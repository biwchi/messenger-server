

export class InvalidRefreshTokenError extends Error {
  constructor(cause?: Error) {
    super('Invalid refresh token')
    this.name = 'InvalidRefreshTokenError'
    this.cause = cause
  }
}

export class RefreshTokenExpiredError extends Error {
  constructor() {
    super('Refresh token expired')
    this.name = 'RefreshTokenExpiredError'
  }
}