import { Chat, type ChatRepository, type ChatRepositoryFindOptions } from '@domain/chat';
import type { DBClient, DBTransaction } from '../postgres.client';
import type { PgTransactionContext } from '../unit-of-work';
import { chatParticipants, chats } from '../schema';
import { and, eq, type InferColumnsDataTypes } from 'drizzle-orm';

export class PgChatRepository implements ChatRepository {
  constructor(
    private readonly db: DBClient,
    private readonly txContext: PgTransactionContext,
  ) { }

  private get conn(): DBClient | DBTransaction {
    return this.txContext.currentOr(this.db);
  }

  private chatSelect = {
    id: chats.id,
    type: chats.type,
    title: chats.title,
    directKey: chats.directKey,
  }

  private mapFromSelect = (result: InferColumnsDataTypes<typeof this.chatSelect>) => {
    return Chat.create({
      id: result.id,
      type: result.type,
      title: result.title ?? undefined,
      photo: undefined,
      directKey: result.directKey ?? undefined,
    })
  }

  public async find(options: ChatRepositoryFindOptions): Promise<Chat[]> {
    const data = await this.conn
      .select(this.chatSelect)
      .from(chats)
      .where(and(
        options.type ? eq(chats.type, options.type) : undefined,
      ))
      .limit(options.limit ?? -1)
      .offset(options.offset ?? 0)

    return data.map(this.mapFromSelect)
  }

  public async findWhereUserIsParticipantAndNotHidden(userId: number): Promise<Chat[]> {
    const data = await this.conn
      .select(this.chatSelect)
      .from(chatParticipants)
      .innerJoin(chats, eq(chatParticipants.chatId, chats.id))
      .where(and(
        eq(chatParticipants.userId, userId),
        eq(chats.type, 'direct'),
      ))

    return data.map(this.mapFromSelect)
  }

  public async create(chat: Chat): Promise<Chat> {
    const data = await this.conn
      .insert(chats)
      .values({
        type: chat.type,
        title: chat.title,
        directKey: chat.directKey,
      })
      .returning({ id: chats.id })
      .then(result => result[0])

    if (!data) {
      throw new Error('Failed to create chat')
    }

    return chat.update({ id: data.id })
  }

  public async update(chat: Chat): Promise<Chat> {
    await this.conn
      .update(chats)
      .set({
        title: chat.title,
        directKey: chat.directKey,
      })
      .where(eq(chats.id, chat.id))

    return chat
  }

  public async delete(id: number): Promise<void> {
    await this.conn
      .delete(chats)
      .where(eq(chats.id, id))
  }
}