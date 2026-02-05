import type { Message } from './message.entity';

export interface MessageRepositoryFindBeforeParams {
  chatId: number
  limit: number
  beforeMessageId?: number
  addOffset?: number
}

export interface MessageRepository {
  findOne(id: number): Promise<Message | null>
  findLast(chatId: number): Promise<Message | null>
  findBefore(params: MessageRepositoryFindBeforeParams): Promise<Message[]>
  create(message: Message): Promise<Message>
  update(message: Message): Promise<Message>
  deleteAllInChat(chatId: number): Promise<void>
}