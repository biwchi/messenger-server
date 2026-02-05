import { RefreshToken, type RefreshTokenRepository } from '@domain/refresh-token';
import type { DBClient, DBTransaction } from '../postgres.client';
import type { PgTransactionContext } from '../unit-of-work';
import { refreshTokens } from '../schema';
import { eq, type InferColumnsDataTypes } from 'drizzle-orm';

export class PgRefreshTokenRepository implements RefreshTokenRepository {
  constructor(
    private readonly db: DBClient,
    private readonly txContext: PgTransactionContext,
  ) { }

  private get conn(): DBClient | DBTransaction {
    return this.txContext.currentOr(this.db);
  }

  private refreshTokenSelect = {
    tokenHash: refreshTokens.tokenHash,
    expiresAt: refreshTokens.expiresAt,
    userId: refreshTokens.userId,
  }

  private mapFromSelect = (result: InferColumnsDataTypes<typeof this.refreshTokenSelect>) => {
    return RefreshToken.create({
      tokenHash: result.tokenHash,
      expiresAt: result.expiresAt,
      userId: result.userId,
    })
  }

  public async create(refreshToken: RefreshToken): Promise<void> {
    await this.conn
      .insert(refreshTokens)
      .values({
        tokenHash: refreshToken.tokenHash,
        expiresAt: refreshToken.expiresAt,
        userId: refreshToken.userId,
      })
  }

  public async find(tokenHash: string): Promise<RefreshToken | null> {
    const data = await this.conn
      .select(this.refreshTokenSelect)
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .limit(1)
      .then(result => result[0])

    if (!data) {
      return null
    }

    return this.mapFromSelect(data)
  }

  public async deleteAll(userId: number): Promise<void> {
    await this.conn
      .delete(refreshTokens)
      .where(eq(refreshTokens.userId, userId))
  }

  public async delete(tokenHash: string): Promise<void> {
    await this.conn
      .delete(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
  }
}