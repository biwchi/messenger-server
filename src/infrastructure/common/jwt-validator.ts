import type { Jwt } from '@application/auth'
import { err, ok, type Result } from 'neverthrow'


type ValidateJwtResult = Result<
  { userId: number },
  { type: 'UnauthorizedError' } |
  { type: 'VerifyTokenError', cause: unknown }
>

export function validateJwt(
  authorization: string | undefined,
  jwtService: Jwt
): ValidateJwtResult {
  if (!authorization) {
    return err({ type: 'UnauthorizedError' })
  }

  const [type, token] = authorization.split(' ')

  if (type !== 'Bearer' || !token) {
    return err({ type: 'UnauthorizedError' })
  }

  try {
    const payload = jwtService.verifyAccessToken(token)

    return ok({
      userId: payload.userId
    })
  }
  catch (cause) {
    return err({ type: 'VerifyTokenError', cause })
  }
}