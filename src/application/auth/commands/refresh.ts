import type { Jwt, JwtPayload } from '../jwt'
import {
  InvalidRefreshTokenError,
  RefreshToken,
  RefreshTokenExpiredError,
  type RefreshTokenRepository,
} from '@domain/refresh-token'
import { hash } from '@application/common/lib/crypto'
import { err, ok, type Result } from 'neverthrow'

export type RefreshError =
  | { type: 'InvalidRefreshTokenError' }
  | { type: 'RefreshTokenExpiredError' }

export type RefreshResult = Result<{
  accessToken: string
  refreshToken: string
}, RefreshError>


export class RefreshCommand {
  constructor(
    private readonly jwt: Jwt,
    private readonly refreshTokenRepository: RefreshTokenRepository,
  ) { }

  public async execute(refreshToken: string): Promise<RefreshResult> {
    const entity = await this.refreshTokenRepository.find(hash(refreshToken))

    if (!entity) {
      return err({ type: 'InvalidRefreshTokenError' })
    }

    if (entity.isExpired()) {
      await this.refreshTokenRepository.delete(entity.tokenHash)
      return err({ type: 'RefreshTokenExpiredError' })
    }

    let data: JwtPayload

    try {
      data = this.jwt.verifyRefreshToken(refreshToken)
    }
    catch (e) {
      const cause = e instanceof Error ? e : undefined
      return err({ type: 'InvalidRefreshTokenError', cause })
    }

    if (entity.userId !== data.userId) {
      return err({ type: 'InvalidRefreshTokenError' })
    }

    const refresh = this.jwt.refreshToken({ userId: data.userId })
    const access = this.jwt.accessToken({ userId: data.userId })

    await this.refreshTokenRepository.deleteAll(entity.userId)
    await this.refreshTokenRepository.create(RefreshToken.create({
      tokenHash: hash(refresh),
      userId: data.userId,
    }))

    return ok({
      accessToken: access,
      refreshToken: refresh,
    })
  }
}