import type { Peer } from '@application/common/types';
import { Chat, type ChatRepository, type ChatRepositoryFindOptions } from '@domain/chat';
import type { MessageEntityRepository, MessageRepository } from '@domain/message';
import { err, ok, type Result } from 'neverthrow';
import type { MessageDto } from '../message.dto';
import { mapMessageToDto } from '../message.mapper';

type GetHistoryError =
  | { type: 'ChatNotFoundError', summary: string }

type GetHistoryResult = Result<MessageDto[], GetHistoryError>

interface GetHistoryParams {
  chatId: Peer
  userId: number
  limit: number
  addOffset?: number
  beforeMessageId?: number
}

export class GetHistoryQuery {
  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly chatRepository: ChatRepository,
    private readonly messageEntityRepository: MessageEntityRepository,
  ) { }

  public async execute({
    chatId,
    userId,
    limit,
    addOffset,
    beforeMessageId,
  }: GetHistoryParams): Promise<GetHistoryResult> {
    const findOptions: ChatRepositoryFindOptions = chatId.type === 'user'
      ? { type: 'direct', directKey: Chat.makeDirectKey(userId, chatId.id) }
      : { id: chatId.id, type: chatId.type }

    const chat = await this.chatRepository
      .find(findOptions)
      .then(chats => chats[0])

    if (!chat) {
      return err({
        type: 'ChatNotFoundError',
        summary: 'Chat not found',
      })
    }

    const messages = await this.messageRepository.findBefore({
      chatId: chat.id,
      beforeMessageId,
      addOffset,
      limit,
    })

    const entitiesMap = await this.messageEntityRepository.findByMessages(
      messages.map(message => message.id)
    )

    const mapped = messages.map(message => mapMessageToDto({
      message,
      entities: entitiesMap.get(message.id) ?? []
    }))

    return ok(mapped)
  }
}