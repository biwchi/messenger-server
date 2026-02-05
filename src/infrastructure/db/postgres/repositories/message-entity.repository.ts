import { MessageEntity, type MessageEntityRepository } from '@domain/message';
import type { DBClient, DBTransaction } from '../postgres.client';
import type { PgTransactionContext } from '../unit-of-work';
import { inArray, type InferColumnsDataTypes } from 'drizzle-orm';
import { messageEntities } from '../schema';

export class PgMessageEntityRepository implements MessageEntityRepository {
  constructor(
    private readonly db: DBClient,
    private readonly txContext: PgTransactionContext,
  ) { }

  private get conn(): DBClient | DBTransaction {
    return this.txContext.currentOr(this.db);
  }

  private messageEntitySelect = {
    id: messageEntities.id,
    messageId: messageEntities.messageId,
    type: messageEntities.type,
    offset: messageEntities.offset,
    length: messageEntities.length,
  }

  private mapFromSelect = (result: InferColumnsDataTypes<typeof this.messageEntitySelect>) => {
    return MessageEntity.create({
      id: result.id,
      messageId: result.messageId,
      type: result.type,
      offset: result.offset,
      length: result.length,
    })
  }

  public async create(messageEntity: MessageEntity): Promise<MessageEntity> {
    const data = await this.conn
      .insert(messageEntities)
      .values({
        messageId: messageEntity.messageId,
        type: messageEntity.type,
        offset: messageEntity.offset,
        length: messageEntity.length,
      })
      .returning({ id: messageEntities.id })
      .then(result => result[0])

    if (!data) {
      throw new Error('Failed to create message entity')
    }

    return messageEntity.update({ id: data.id })
  }

  public async findByMessages(messageIds: number[]): Promise<Map<number, MessageEntity[]>> {
    const data = await this.conn
      .select(this.messageEntitySelect)
      .from(messageEntities)
      .where(inArray(messageEntities.messageId, messageIds))
      .then(result => result.map(this.mapFromSelect))

    return data.reduce((acc, entity) => {
      acc.set(entity.messageId, [...(acc.get(entity.messageId) ?? []), entity])
      return acc
    }, new Map<number, MessageEntity[]>())
  }
}