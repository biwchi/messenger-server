import type { ChatParticipantRepository, ChatRepository } from '@domain/chat'
import type { ChatDto } from '../chat.dto'
import { ok, type Result } from 'neverthrow'
import type { UserRepository } from '@domain/user';
import type { MessageRepository } from '@domain/message';

type GetChatsResult = Result<ChatDto[], never>

interface GetChatsParams {
  userId: number;
}

export class GetChatsQuery {
  constructor(
    private readonly chatRepository: ChatRepository,
    private readonly chatParticipantRepository: ChatParticipantRepository,
    private readonly userRepository: UserRepository,
    private readonly messageRepository: MessageRepository,
  ) { }

  public async execute({ userId }: GetChatsParams): Promise<GetChatsResult> {
    const chats = await this.chatRepository.findWhereUserIsParticipantAndNotHidden(userId)

    const mapPromise = chats.map(async (chat) => {
      const lastMessage = await this.messageRepository.findLast(chat.id)

      if (chat.type !== 'direct') {
        return {
          id: chat.id,
          type: chat.type,
          title: chat.title ?? '',
          photo: null,
          lastMessageId: lastMessage?.id ?? null
        }
      }

      const nextParticipant = await this.chatParticipantRepository
        .findNextDirectParticipant(chat.id, userId)

      const user = nextParticipant
        ? await this.userRepository.findById(nextParticipant.userId)
        : null

      if (!user) {
        return null
      }

      return {
        id: user.id,
        type: chat.type,
        title: user.title,
        photo: null,
        lastMessageId: lastMessage?.id ?? null
      }
    })

    const mapResult = await Promise
      .all(mapPromise)
      .then(results => results.filter(result => result !== null))

    return ok(mapResult)
  }
}