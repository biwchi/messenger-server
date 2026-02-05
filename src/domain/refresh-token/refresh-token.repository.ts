import type { RefreshToken } from './refresh-token.entity'

export interface RefreshTokenRepository {
  create(refreshToken: RefreshToken): Promise<void>
  find(tokenHash: string): Promise<RefreshToken | null>
  // Delete all refresh tokens for a user
  deleteAll(userId: number): Promise<void>
  delete(tokenHash: string): Promise<void>
}