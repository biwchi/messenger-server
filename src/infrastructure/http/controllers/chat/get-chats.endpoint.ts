import type { GetChatsQuery } from '@application/chat';
import { authMiddleware } from '@infrastructure/http/middlewares';
import Elysia, { InternalServerError, status, t } from 'elysia';
import { chatDtoSchema } from './schema-dto';

export function getChatsEndpoint(getChats: GetChatsQuery) {
  return new Elysia()
    .use(authMiddleware)
    .get('', async ({ userId }) => {
      const result = await getChats.execute({
        userId,
      })

      if (result.isErr()) {
        throw new InternalServerError()
      }

      return status(200, result.value)
    }, {
      response: {
        200: t.Array(chatDtoSchema),
        500: t.Object({
          summary: t.Literal('Internal server error'),
        }),
      },
      detail: {
        summary: 'Get chats',
        description: 'Get all chats for the current user',
        tags: ['Chat']
      }
    })
}