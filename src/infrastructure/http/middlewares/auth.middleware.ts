import Elysia, { InternalServerError, } from 'elysia';
import { UnauthorizedError } from '../shared/errors';
import type { HttpInstanceStore } from '../setup';
import { validateJwt } from '@infrastructure/common/jwt-validator';

export const authMiddleware = new Elysia({
  name: 'AppAuthMiddleware',
})
  .resolve(({ headers, store }) => {
    const _store: HttpInstanceStore = store

    if (!_store.jwtService) {
      throw new InternalServerError('JWT service is not initialized')
    }

    const authorization = headers['authorization']
    const result = validateJwt(authorization, _store.jwtService)

    if (result.isErr()) {
      switch (result.error.type) {
        case 'UnauthorizedError':
          throw new UnauthorizedError()
        case 'VerifyTokenError':
          throw result.error.cause
      }
    }

    return result.value
  })
  .as('scoped')