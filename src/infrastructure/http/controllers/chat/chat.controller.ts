import type { GetChatsQuery } from '@application/chat'
import Elysia from 'elysia'
import { getChatsEndpoint } from './get-chats.endpoint'


export function createChatController({
  getChats,
}: {
  getChats: GetChatsQuery
}) {
  return new Elysia({ prefix: '/chats' })
    .use(getChatsEndpoint(getChats))

}