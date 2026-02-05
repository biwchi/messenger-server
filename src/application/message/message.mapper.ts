import type { Message, MessageEntity } from '@domain/message';
import type { MessageDto } from './message.dto';

export function mapMessageToDto({
  message,
  entities
}: { message: Message, entities: MessageEntity[] }): MessageDto {
  return {
    id: message.id,
    chatId: message.chatId,
    senderId: message.senderUserId ?? 0,
    text: message.text ?? '',
    createdAt: message.createdAt.toISOString(),
    editedAt: message.editedAt?.toISOString(),
    entities: entities.map(entity => ({
      id: entity.id,
      type: entity.type,
      offset: entity.offset,
      length: entity.length,
      url: entity.url,
      userId: entity.userId,
      customEmojiId: entity.customEmojiId,
    })),
  }

}