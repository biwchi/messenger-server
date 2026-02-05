import { Message, type MessageRepository, type MessageRepositoryFindBeforeParams } from '@domain/message';
import type { DBClient, DBTransaction, PgTransactionContext } from '..';
import { messages } from '../schema';
import { and, desc, eq, lt, type InferColumnsDataTypes } from 'drizzle-orm';
import { redis } from '@infrastructure/db/redis';

type CachedMessage = {
  id: number;
  chatId: number;
  senderUserId: number;
  senderChatId: number;
  text: string;
  createdAt: Date;
  editedAt: Date;
}

export class CachedPgMessageRepository implements MessageRepository {
  private readonly pg: PgMessageRepository
  private readonly keys = {
    messageList: (chatId: number) => `message-list:${chatId}` as const,
    message: (id: number) => `message:${id}` as const,
  }

  constructor(db: DBClient, txContext: PgTransactionContext) {
    this.pg = new PgMessageRepository(db, txContext)
  }

  private toCachedObject = (entity: Message) => {
    return {
      id: entity.id,
      chatId: entity.chatId,
      senderUserId: entity.senderUserId,
      senderChatId: entity.senderChatId,
      text: entity.text,
      createdAt: entity.createdAt,
      editedAt: entity.editedAt,
    }
  }

  private fromCachedObject = (object: CachedMessage) => {
    return Message.create({
      id: object.id,
      chatId: object.chatId,
      senderUserId: object.senderUserId,
      senderChatId: object.senderChatId,
      text: object.text,
    })
  }


  public async findOne(id: number): Promise<Message | null> {
    const key = this.keys.message(id)
    const cached = await redis.getObject<CachedMessage>(key)

    if (cached) {
      return this.fromCachedObject(cached)
    }

    const data = await this.pg.findOne(id)

    if (data) {
      await redis.setObject(key, this.toCachedObject(data))
    }

    return data
  }

  public async findLast(chatId: number): Promise<Message | null> {
    return this.pg.findLast(chatId)
  }

  // TODO: Add support for addOffset
  public async findBefore(params: MessageRepositoryFindBeforeParams): Promise<Message[]> {
    const key = this.keys.messageList(params.chatId)

    const ids = await redis.client.zrevrangebyscore(
      key,
      '+inf',
      params.beforeMessageId ?? '-inf',
      'LIMIT',
      0,
      params.limit,
    ).then(result => result.map(Number))

    if (ids.length < params.limit) {
      const messages = await this.pg.findBefore(params)

      if (messages.length) {
        await redis.client.zadd(
          key,
          ...messages.map(m => [m.id, m.id]).flat()
        )
      }

      return messages
    }

    const messages = await Promise
      .all(ids.map(id => this.findOne(id)))
      .then(r => r.filter(i => i !== null))

    return messages
  }

  public async create(message: Message): Promise<Message> {
    const created = await this.pg.create(message)

    const key = this.keys.message(created.id)
    const cached = this.toCachedObject(created)

    await redis.setObject(key, cached)
    await redis.client.zadd(
      this.keys.messageList(created.chatId),
      created.id,
      created.id,
    )

    return created
  }

  public async update(message: Message): Promise<Message> {
    const key = this.keys.message(message.id)
    const updated = await this.pg.update(message)
    await redis.setObject(key, this.toCachedObject(message))

    return updated
  }

  public async deleteAllInChat(chatId: number): Promise<void> {
    await redis.client.del(this.keys.messageList(chatId))
    return this.pg.deleteAllInChat(chatId)
  }
}

class PgMessageRepository implements MessageRepository {
  constructor(
    private readonly db: DBClient,
    private readonly txContext: PgTransactionContext,
  ) { }

  private get conn(): DBClient | DBTransaction {
    return this.txContext.currentOr(this.db);
  }

  private messageSelect = {
    id: messages.id,
    chatId: messages.chatId,
    senderUserId: messages.senderUserId,
    senderChatId: messages.senderChatId,
    text: messages.text,
    createdAt: messages.createdAt,
    editedAt: messages.editedAt,
  }

  private mapFromSelect = (result: InferColumnsDataTypes<typeof this.messageSelect>) => {
    return Message.create({
      id: result.id,
      chatId: result.chatId,
      senderUserId: result.senderUserId ?? undefined,
      senderChatId: result.senderChatId ?? undefined,
      text: result.text ?? undefined,
      createdAt: result.createdAt,
      editedAt: result.editedAt ?? undefined,
    })
  }

  public async findOne(id: number): Promise<Message | null> {
    const data = await this.conn
      .select(this.messageSelect)
      .from(messages)
      .where(eq(messages.id, id))
      .then(result => result[0])

    return data ? this.mapFromSelect(data) : null
  }

  public async findLast(chatId: number): Promise<Message | null> {
    const data = await this.conn
      .select(this.messageSelect)
      .from(messages)
      .where(eq(messages.chatId, chatId))
      .orderBy(desc(messages.id))
      .limit(1)
      .then(result => result[0])

    if (!data) {
      return null
    }

    return this.mapFromSelect(data)
  }

  public async findBefore(params: MessageRepositoryFindBeforeParams): Promise<Message[]> {
    return this.conn
      .select(this.messageSelect)
      .from(messages)
      .where(and(
        eq(messages.chatId, params.chatId),
        params.beforeMessageId ? lt(messages.id, params.beforeMessageId) : undefined
      ))
      .orderBy(desc(messages.id))
      .limit(params.limit)
      .offset(params.addOffset ?? 0)
      .then(result => result.map(this.mapFromSelect))
  }

  public async create(message: Message): Promise<Message> {
    const data = await this.conn
      .insert(messages)
      .values({
        chatId: message.chatId,
        senderUserId: message.senderUserId,
        senderChatId: message.senderChatId,
        text: message.text,
        replyToMessageId: message.replyToMessageId,
        createdAt: message.createdAt,
        editedAt: message.editedAt,
      })
      .returning({ id: messages.id })
      .then(result => result[0])

    if (!data) {
      throw new Error('Failed to create message')
    }

    return message.update({ id: data.id })
  }

  public async update(message: Message): Promise<Message> {
    const data = await this.conn
      .update(messages)
      .set({
        text: message.text,
        editedAt: message.editedAt,
      })
      .where(eq(messages.id, message.id))

    if (!data.rowCount) {
      throw new Error('Failed to update message')
    }

    return message
  }

  public async deleteAllInChat(chatId: number): Promise<void> {
    await this.conn
      .delete(messages)
      .where(eq(messages.chatId, chatId))
  }
}
