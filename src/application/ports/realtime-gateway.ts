import type { ChatDto } from '@application/chat'
import type { Peer } from '@application/common/types'
import type { MessageDto } from '@application/message'

export type RealtimeChatEmit =
  | { type: 'message:new', data: { message: MessageDto, chatId: Peer } }
  | { type: 'message:edit', data: { message: MessageDto, chatId: Peer } }
  | { type: 'message:delete', data: { messageId: number, chatId: Peer } }
  | { type: 'message:read', data: { messageId: number, chatId: Peer } }
  | { type: 'typing', data: { userId: number, chatId: Peer } }

export type RealtimeChatListEmit =
  | { type: 'chat:new', data: { chat: ChatDto, userId: number } }
  | { type: 'chat:edit', data: { chat: ChatDto, userId: number } }
  | { type: 'chat:delete', data: { chatId: number, userId: number } }

export interface RealtimeGateway {
  emitToChat(chatId: Peer, emit: RealtimeChatEmit): Promise<void>
  emitToChatList(userId: number, emit: RealtimeChatListEmit): Promise<void>
}