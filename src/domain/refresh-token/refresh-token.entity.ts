export class RefreshToken {
  private static readonly EXPIRATION_TIME = 15 * 24 * 60 * 60 * 1000; // 15 days

  constructor(
    public tokenHash: string,
    public expiresAt: Date,
    public userId: number,
  ) { }

  static create(params: {
    tokenHash: string
    userId: number
    expiresAt?: Date
  }): RefreshToken {
    return new RefreshToken(
      params.tokenHash,
      params.expiresAt ?? new Date(Date.now() + this.EXPIRATION_TIME),
      params.userId,
    )
  }

  public isExpired(): boolean {
    return new Date() > this.expiresAt;
  }
}