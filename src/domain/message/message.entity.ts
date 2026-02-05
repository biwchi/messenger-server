import { temporaryId } from '@domain/common/utils';

interface MessageUpdateParams {
  id?: number;
}

export class Message {
  constructor(
    public id: number,
    public chatId: number,
    public createdAt: Date,
    public senderUserId?: number,
    public senderChatId?: number,
    public text?: string,
    public editedAt?: Date,
    public replyToMessageId?: number,
  ) { }

  static create(params: {
    chatId: number;
    senderUserId?: number;
    senderChatId?: number;
    text?: string;
    createdAt?: Date;
    editedAt?: Date;
    replyToMessageId?: number;
  } & MessageUpdateParams) {
    return new Message(
      params.id ?? temporaryId(),
      params.chatId,
      params.createdAt ?? new Date(),
      params.senderUserId,
      params.senderChatId,
      params.text,
      params.editedAt,
      params.replyToMessageId,
    )
  }

  public update(params: MessageUpdateParams): Message {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        (this as any)[key] = value;
      }
    })

    return this;
  }
}