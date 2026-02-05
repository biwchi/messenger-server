export interface JwtPayload {
  userId: number
}

export interface Jwt {
  accessToken(payload: JwtPayload): string
  refreshToken(payload: JwtPayload): string
  verifyRefreshToken(token: string): JwtPayload
  verifyAccessToken(token: string): JwtPayload
}