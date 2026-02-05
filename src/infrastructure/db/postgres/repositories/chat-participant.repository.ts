import { ChatParticipant, type ChatParticipantRepository, type ChatParticipantRepositoryFindOptions } from '@domain/chat';
import type { DBClient, DBTransaction } from '../postgres.client';
import type { PgTransactionContext } from '../unit-of-work';
import { chatParticipants } from '../schema';
import { and, eq, type InferColumnsDataTypes } from 'drizzle-orm';

export class PgChatParticipantRepository implements ChatParticipantRepository {
  constructor(
    private readonly db: DBClient,
    private readonly txContext: PgTransactionContext,
  ) { }

  private get conn(): DBClient | DBTransaction {
    return this.txContext.currentOr(this.db);
  }

  private chatParticipantSelect = {
    id: chatParticipants.id,
    chatId: chatParticipants.chatId,
    userId: chatParticipants.userId,
    role: chatParticipants.role,
    isMuted: chatParticipants.isMuted,
    isArchived: chatParticipants.isArchived,
    isPinned: chatParticipants.isPinned,
    isHidden: chatParticipants.isHidden,
  }

  private mapFromSelect = (result: InferColumnsDataTypes<typeof this.chatParticipantSelect>) => {
    return ChatParticipant.create({
      id: result.id,
      chatId: result.chatId,
      userId: result.userId,
      role: result.role,
      isMuted: result.isMuted,
      isArchived: result.isArchived,
      isPinned: result.isPinned,
      isHidden: result.isHidden,
    })
  }

  public async find(options: ChatParticipantRepositoryFindOptions): Promise<ChatParticipant[]> {
    const data = await this.conn
      .select(this.chatParticipantSelect)
      .from(chatParticipants)
      .where(and(
        options.chatId ? eq(chatParticipants.chatId, options.chatId) : undefined,
        options.userId ? eq(chatParticipants.userId, options.userId) : undefined,
      ))

    return data.map(this.mapFromSelect)
  }

  public async findOne(chatId: number, userId: number): Promise<ChatParticipant | null> {
    const data = await this.conn
      .select(this.chatParticipantSelect)
      .from(chatParticipants)
      .where(and(
        eq(chatParticipants.chatId, chatId),
        eq(chatParticipants.userId, userId),
      ))
      .then(result => result[0])

    return data ? this.mapFromSelect(data) : null
  }

  public async findNextDirectParticipant(chatId: number, userId: number): Promise<ChatParticipant | null> {
    const data = await this.conn
      .select(this.chatParticipantSelect)
      .from(chatParticipants)
      .where(and(
        eq(chatParticipants.chatId, chatId),
        eq(chatParticipants.userId, userId),
      ))
      .then(result => result[0])

    return data ? this.mapFromSelect(data) : null
  }

  public async create(participant: ChatParticipant): Promise<ChatParticipant> {
    const data = await this.conn
      .insert(chatParticipants)
      .values({
        role: participant.role,
        isMuted: participant.isMuted,
        isArchived: participant.isArchived,
        isPinned: participant.isPinned,
        isHidden: participant.isHidden,
        clearedUpToMessageId: participant.clearedUpToMessageId,
        lastReadMessageId: participant.lastReadMessageId,
        chatId: participant.chatId,
        userId: participant.userId,
      })
      .returning({ id: chatParticipants.id })
      .then(result => result[0])

    if (!data) {
      throw new Error('Failed to create chat participant')
    }

    return participant.update({ id: data.id })
  }

  public async update(participant: ChatParticipant): Promise<ChatParticipant> {
    await this.conn
      .update(chatParticipants)
      .set({
        role: participant.role,
        clearedUpToMessageId: participant.clearedUpToMessageId,
        lastReadMessageId: participant.lastReadMessageId,
        isMuted: participant.isMuted,
        isArchived: participant.isArchived,
        isPinned: participant.isPinned,
        isHidden: participant.isHidden,
      })
      .where(eq(chatParticipants.id, participant.id))

    return participant
  }

  public async delete(chatId: number, userId: number): Promise<void> {
    await this.conn
      .delete(chatParticipants)
      .where(and(
        eq(chatParticipants.chatId, chatId),
        eq(chatParticipants.userId, userId),
      ))
  }
}