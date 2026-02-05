import {
  Message,
  MessageEntity,
  type MessageEntityRepository,
  type MessageRepository,
} from '@domain/message';
import type { MessageDto, SendMessageDto } from '../message.dto';
import { err, ok, Result } from 'neverthrow';
import { Chat, type ChatRepository, type ChatParticipantRepository, ChatParticipant } from '@domain/chat';
import type { UnitOfWork } from '@application/common/types';
import type { UserRepository } from '@domain/user';
import { mapMessageToDto } from '../message.mapper';
import type { RealtimeGateway } from '@application/ports/realtime-gateway';

type SendMessageError = { type: 'ChatNotFoundError' }
type SendMessageResult = Result<MessageDto, SendMessageError>

interface SendMessageParams {
  data: SendMessageDto;
  senderId: number;
}

export class SendMessageCommand {
  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly messageEntityRepository: MessageEntityRepository,
    private readonly userRepository: UserRepository,
    private readonly chatRepository: ChatRepository,
    private readonly chatParticipantRepository: ChatParticipantRepository,
    private readonly realtimeGateway: RealtimeGateway,
    private readonly unitOfWork: UnitOfWork,
  ) { }

  public async execute({
    data,
    senderId,
  }: SendMessageParams): Promise<SendMessageResult> {
    const result = await this.unitOfWork.transaction(async () => {
      let chat: Chat

      if (data.chatId.type === 'user') {
        const directKey = Chat.makeDirectKey(senderId, data.chatId.id)

        const chatResult = await this.chatRepository
          .find({ directKey, type: 'direct' })
          .then(chats => chats[0])

        if (!chatResult) {
          const recipient = await this.userRepository.find({ id: data.chatId.id })

          if (!recipient) {
            return err({
              type: 'ChatNotFoundError' as const,
            })
          }
        }

        chat = chatResult ?? await this.chatRepository.create(Chat.create({
          type: 'direct',
          directKey,
        }))

        for (const userId of [senderId, data.chatId.id]) {
          const existing = await this.chatParticipantRepository
            .find({ chatId: chat.id, userId })
            .then(participants => participants[0])

          if (!existing) {
            await this.chatParticipantRepository.create(ChatParticipant.create({
              chatId: chat.id,
              userId,
            }))
          }
        }
      }
      else {
        const chatResult = await this.chatRepository
          .find({ id: data.chatId.id, type: data.chatId.type })
          .then(chats => chats[0])

        if (!chatResult) {
          return err({
            type: 'ChatNotFoundError' as const,
          })
        }

        chat = chatResult
      }

      const message = await this.messageRepository.create(Message.create({
        text: data.text,
        chatId: chat.id,
        replyToMessageId: data.replyToMessageId,
        senderUserId: senderId,
      }))

      const entities: MessageEntity[] = []

      for (const entity of data.entities ?? []) {
        entities.push(
          await this.messageEntityRepository.create(MessageEntity.create({
            messageId: message.id,
            type: entity.type,
            offset: entity.offset,
            length: entity.length,
            url: entity.url,
            userId: entity.userId,
            customEmojiId: entity.customEmojiId,
          }))
        )
      }

      return ok({ message, entities })
    })

    if (result.isErr()) {
      return err(result.error)
    }

    const message = result.value
    const dto = mapMessageToDto(message)

    await this.realtimeGateway.emitToChat(data.chatId, {
      type: 'message:new',
      data: {
        message: dto,
        chatId: data.chatId,
      }
    })

    return ok(dto)
  }
}