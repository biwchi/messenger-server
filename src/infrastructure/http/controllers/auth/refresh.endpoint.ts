import type { RefreshCommand } from '@application/auth/commands';
import Elysia, { status, t } from 'elysia';

export function refreshEndpoint(refresh: RefreshCommand) {
  return new Elysia()
    .post('/refresh', async ({ body }) => {
      const result = await refresh.execute(body.refreshToken)

      if (result.isErr()) {
        switch (result.error.type) {
          case 'InvalidRefreshTokenError':
            return status(401, {
              summary: 'Invalid refresh token',
            })
          case 'RefreshTokenExpiredError':
            return status(401, {
              summary: 'Refresh token expired',
            })
        }
      }

      return status(200, result.value)
    }, {
      body: t.Object({
        refreshToken: t.String(),
      }),
      response: {
        200: t.Object({
          accessToken: t.String(),
          refreshToken: t.String(),
        }),
        401: t.Object({
          summary: t.Union([
            t.Literal('Invalid refresh token'),
            t.Literal('Refresh token expired'),
          ]),
        }),
      },
      detail: {
        summary: 'Refresh token',
        description: 'Refresh the access token',
        tags: ['Auth']
      }
    })

}