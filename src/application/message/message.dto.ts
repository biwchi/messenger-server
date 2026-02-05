import type { Peer } from '@application/common/types';
import type { MessageEntityType } from '@domain/message';

export interface MessageEntityDto {
  type: MessageEntityType;
  offset: number;
  length: number;
  url?: string;
  userId?: number;
  customEmojiId?: number;
}

export interface SendMessageDto {
  text: string;
  chatId: Peer;
  entities?: MessageEntityDto[];
  replyToMessageId?: number;
}

export interface MessageDto {
  id: number;
  chatId: number;
  senderId: number;
  text: string;
  createdAt: string;
  editedAt?: string;
  entities?: MessageEntityDto[];
}