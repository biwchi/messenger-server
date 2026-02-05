import type { MessageEntity } from './message-entity.entity';

export interface MessageEntityRepository {
  create(messageEntity: MessageEntity): Promise<MessageEntity>
  findByMessages(messageIds: number[]): Promise<Map<number, MessageEntity[]>>
}