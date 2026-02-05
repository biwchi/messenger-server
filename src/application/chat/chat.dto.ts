import type { FileDto, Peer } from '@application/common/types';
import type { ChatType } from '@domain/chat';


interface ChatPhotoInfo {
  small: FileDto;
  large: FileDto
}

export interface ChatDto {
  id: number;
  type: ChatType;
  title: string
  photo: ChatPhotoInfo | null
  lastMessageId: number | null
}

export interface DeleteChatDto {
  chatId: Peer
  deleteForBoth?: boolean
}