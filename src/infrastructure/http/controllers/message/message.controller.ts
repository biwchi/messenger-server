import Elysia from 'elysia';
import { sendCodeEndpoint } from '../user/send-code.endpoint';
import type { GetHistoryQuery, SendMessageCommand } from '@application/message';
import { sendMessageEndpoint } from './send-message.endpoint';
import { getHistoryEndpoint } from './get-history.endpoint';

export const createMessageController = ({ sendMessage, getHistory }: {
  sendMessage: SendMessageCommand,
  getHistory: GetHistoryQuery
}) => {
  return new Elysia({ prefix: '/messages' })
    .use(sendMessageEndpoint(sendMessage))
    .use(getHistoryEndpoint(getHistory))
}