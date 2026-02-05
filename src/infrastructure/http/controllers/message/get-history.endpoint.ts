import type { GetHistoryQuery } from '@application/message';
import Elysia, { status, t } from 'elysia';
import { messageDtoSchema } from './schema-dto';
import { authMiddleware } from '@infrastructure/http/middlewares';
import { unauthorizedResponseSchema, peerSchema } from '@infrastructure/http/shared/schema';

export function getHistoryEndpoint(getHistory: GetHistoryQuery) {
  return new Elysia()
    .use(authMiddleware)
    .post('/get-history', async ({ body, userId }) => {
      const result = await getHistory.execute({
        userId,
        chatId: body.chatId,
        limit: body.limit,
        addOffset: body.addOffset,
        beforeMessageId: body.beforeMessageId,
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
      body: t.Object({
        chatId: peerSchema,
        limit: t.Number({ default: 20 }),
        addOffset: t.Optional(t.Number()),
        beforeMessageId: t.Optional(t.Number()),
      }),
      detail: {
        summary: 'Get history',
        description: 'Get chat recent message history',
        tags: ['Message']
      },
      response: {
        404: t.Object({ summary: t.Literal('Chat not found') }),
        200: t.Array(messageDtoSchema),
        401: unauthorizedResponseSchema,
      }
    })
}