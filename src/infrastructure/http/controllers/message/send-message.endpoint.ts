import type { SendMessageCommand } from '@application/message';
import Elysia, { status, t } from 'elysia';
import { messageDtoSchema, sendMessageSchema } from './schema-dto';
import { authMiddleware } from '@infrastructure/http/middlewares';
import { unauthorizedResponseSchema } from '@infrastructure/http/shared/schema';

export function sendMessageEndpoint(sendMessage: SendMessageCommand) {
  return new Elysia()
    .use(authMiddleware)
    .post('/send-message', async ({ body, userId }) => {
      const result = await sendMessage.execute({
        data: body,
        senderId: userId,
      })

      if (result.isErr()) {
        switch (result.error.type) {
          case 'ChatNotFoundError':
            return status(404, {
              summary: 'Chat not found',
            })
        }
      }

      return status(200, result.value)
    }, {
      body: sendMessageSchema,
      response: {
        404: t.Object({
          summary: t.Literal('Chat not found'),
        }),
        401: unauthorizedResponseSchema,
        200: messageDtoSchema,
      },
      detail: {
        summary: 'Send message',
        description: 'Send a message to a chat',
        tags: ['Message']
      }
    })
}