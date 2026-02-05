import type { Jwt, JwtPayload } from '@application/auth/jwt'
import {
  sign,
  verify,
  type JwtPayload as JwtWebTokenPayload
} from 'jsonwebtoken'

export class JwtWebToken implements Jwt {
  private readonly refreshTokenSecret = Bun.env.APP_JWT_REFRESH_TOKEN_SECRET
  private readonly accessTokenSecret = Bun.env.APP_JWT_ACCESS_TOKEN_SECRET

  private get accessSecret(): string {
    if (!this.accessTokenSecret) {
      throw new Error('Access token secret is not set')
    }

    return this.accessTokenSecret
  }

  private get refreshSecret(): string {
    if (!this.refreshTokenSecret) {
      throw new Error('Refresh token secret is not set')
    }

    return this.refreshTokenSecret
  }

  private parsePayload(payload: string | JwtWebTokenPayload): JwtPayload {
    if (typeof payload === 'string') {
      throw new Error('Invalid payload')
    }

    if (!('userId' in payload) || typeof payload.userId !== 'number') {
      throw new Error('User ID is required')
    }

    return {
      userId: payload.userId,
    }

  }

  public accessToken(payload: JwtPayload): string {
    return sign(payload, this.accessSecret, { expiresIn: '1h' })
  }

  public refreshToken(payload: JwtPayload): string {
    return sign(payload, this.refreshSecret, { expiresIn: '7d' })
  }

  public verifyRefreshToken(token: string): JwtPayload {
    return this.parsePayload(verify(token, this.refreshSecret))
  }

  public verifyAccessToken(token: string): JwtPayload {
    return this.parsePayload(verify(token, this.accessSecret))
  }
}