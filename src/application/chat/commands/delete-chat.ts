import type { UnitOfWork } from '@application/common/types';
import {
  Chat,
  ChatParticipant,
  type ChatParticipantRepository,
  type ChatRepository,
  type ChatRepositoryFindOptions,
} from '@domain/chat';
import { err, ok, type Result } from 'neverthrow';
import type { DeleteChatDto } from '../chat.dto';
import type { MessageRepository } from '@domain/message';

type DeleteChatError =
  | { type: 'ChatNotFoundError', summary: string }

type DeleteChatResult = Result<void, DeleteChatError>

interface DeleteChatParams {
  data: DeleteChatDto
  userId: number
}

export class DeleteChatCommand {
  constructor(
    private readonly chatRepository: ChatRepository,
    private readonly chatParticipantRepository: ChatParticipantRepository,
    private readonly messageRepository: MessageRepository,
    private readonly unitOfWork: UnitOfWork,
  ) { }

  public async execute({ data, userId }: DeleteChatParams): Promise<DeleteChatResult> {
    const { chatId, deleteForBoth } = data

    const findOptions: ChatRepositoryFindOptions = chatId.type === 'user'
      ? { type: 'direct', directKey: Chat.makeDirectKey(userId, chatId.id) }
      : { id: chatId.id, type: chatId.type }

    const chat = await this.chatRepository
      .find(findOptions)
      .then(chats => chats[0])

    if (!chat) {
      return err({
        type: 'ChatNotFoundError' as const,
        summary: 'Chat not found',
      })
    }

    await this.unitOfWork.transaction(async () => {
      if (chatId.type !== 'user') {
        await this.chatParticipantRepository.delete(chat.id, userId)
        return
      }

      const participants = deleteForBoth ? [userId] : [userId, chatId.id]

      for (const participant of participants) {
        let existing = await this.chatParticipantRepository.findOne(chat.id, participant)

        if (!existing) {
          existing = await this.chatParticipantRepository.create(ChatParticipant.create({
            chatId: chat.id,
            userId: participant
          }))
        }

        const lastMessage = !deleteForBoth
          ? await this.messageRepository.findLast(chat.id)
          : null

        await this.chatParticipantRepository.update(existing.update({
          isHidden: true,
          clearedUpToMessageId: lastMessage?.id,
        }))
      }

      if (deleteForBoth) {
        await this.messageRepository.deleteAllInChat(chat.id)
      }
    })

    return ok()
  }
}