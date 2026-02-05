import { temporaryId } from '@domain/common/utils';

export type MessageEntityType = |
  'bold' |
  'italic' |
  'underline' |
  'strikethrough' |
  'spoiler' |
  'url' |
  'text-link' |
  'mention' |
  'custom-emoji'

interface MessageEntityUpdateParams {
  id?: number;
}

export class MessageEntity {
  constructor(
    public id: number,
    public messageId: number,
    public type: MessageEntityType,
    public offset: number,
    public length: number,
    // if type is text-link
    public url?: string,
    // if type is mention
    public userId?: number,
    // if type is custom-emoji
    public customEmojiId?: number,
  ) { }

  static create(params: {
    messageId: number;
    type: MessageEntityType;
    offset: number;
    length: number;
    url?: string;
    userId?: number;
    customEmojiId?: number;
  } & MessageEntityUpdateParams): MessageEntity {
    return new MessageEntity(
      params.id ?? temporaryId(),
      params.messageId,
      params.type,
      params.offset,
      params.length,
      params.url,
      params.userId,
      params.customEmojiId,
    )
  }

  public update(params: MessageEntityUpdateParams): MessageEntity {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        (this as any)[key] = value
      }
    })

    return this
  }
}