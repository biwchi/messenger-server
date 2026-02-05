import type { GetMeQuery } from '@application/auth/query'
import { authMiddleware } from '@infrastructure/http/middlewares'
import Elysia, { status, t } from 'elysia'

export function getMeEndpoint(getMe: GetMeQuery) {
  return new Elysia()
    .use(authMiddleware)
    .get('/me', async ({ userId }) => {
      const result = await getMe.execute(userId)

      if (result.isErr()) {
        switch (result.error.type) {
          case 'UserNotFoundError':
            return status(404, {
              summary: 'User not found',
            })
        }
      }

      return status(200, result.value)
    }, {
      response: {
        404: t.Object({
          summary: t.Literal('User not found'),
        }),
        200: t.Object({
          id: t.Number(),
          username: t.Nullable(t.String()),
          firstName: t.Nullable(t.String()),
          lastName: t.Nullable(t.String()),
        }),
      },
      detail: {
        summary: 'Get me',
        description: 'Get the current user details',
        tags: ['Auth']
      }
    })
}