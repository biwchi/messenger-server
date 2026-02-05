import { temporaryId } from '@domain/common/utils';

type ChatParticipantRole = 'admin' | 'member';

interface ChatParticipantUpdateParams {
  id?: number;
  role?: ChatParticipantRole;
  isMuted?: boolean;
  isArchived?: boolean;
  isPinned?: boolean;
  isHidden?: boolean;
  clearedUpToMessageId?: number;
  lastReadMessageId?: number;
}

export class ChatParticipant {
  constructor(
    public id: number,
    public chatId: number,
    public userId: number,
    public role: ChatParticipantRole,
    public isMuted: boolean,
    public isArchived: boolean,
    public isPinned: boolean,
    public isHidden: boolean,
    public clearedUpToMessageId?: number,
    public lastReadMessageId?: number,
  ) { }

  static create(params: {
    id?: number;
    chatId: number;
    userId: number;
  } & ChatParticipantUpdateParams): ChatParticipant {
    return new ChatParticipant(
      params.id ?? temporaryId(),
      params.chatId,
      params.userId,
      params.role ?? 'member',
      params.isMuted ?? false,
      params.isArchived ?? false,
      params.isPinned ?? false,
      params.isHidden ?? false,
      params.clearedUpToMessageId,
      params.lastReadMessageId,
    )
  }

  public update(params: ChatParticipantUpdateParams): ChatParticipant {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        (this as any)[key] = value
      }
    })

    return this
  }
}