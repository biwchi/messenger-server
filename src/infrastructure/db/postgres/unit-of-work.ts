import type { UnitOfWork } from '@application/common/types';
import type { DBClient, DBTransaction } from './postgres.client';
import { AsyncLocalStorage } from 'node:async_hooks';

/**
 * Provides an implicit "current transaction" for the ongoing async call-chain.
 * Repositories can query `currentOr(db)` to transparently use a transaction
 * when executed inside a UnitOfWork transaction wrapper.
 */
export class PgTransactionContext {
  private readonly storage = new AsyncLocalStorage<DBTransaction>();

  public run<T>(tx: DBTransaction, fn: () => Promise<T>): Promise<T> {
    return this.storage.run(tx, fn);
  }

  public current(): DBTransaction | undefined {
    return this.storage.getStore();
  }

  public currentOr(db: DBClient): DBClient | DBTransaction {
    return this.current() ?? db;
  }
}

export class PgUnitOfWork implements UnitOfWork {
  constructor(
    private readonly db: DBClient,
    private readonly txContext: PgTransactionContext,
  ) { }

  /**
   * Use with caution
   * @description Executes a function within a transaction using async local storage.
   * Use same `PgTransactionContext` instance when creating repositories.
   * ```md
   * Avoid using inside transaction: 
   * ❌ Do NOT use setTimeout / setInterval
   * ❌ Do NOT enqueue jobs
   * ❌ Do NOT spawn workers
   * ❌ Do NOT fire-and-forget promises
   * ❌ Do NOT pass callbacks to external libraries
   * ```
   * @param fn - The function to execute within the transaction.
   * @example
   * ```typescript
   * await this.unitOfWork.transaction(async () => {
   *   await this.userRepository.create(user);
   *   await this.otpCodeRepository.create(otpCode);
   *   await this.refreshTokenRepository.create(refreshToken);
   * });
   * ```
   */
  public async transaction<T>(fn: () => Promise<T>): Promise<T> {
    const currentTx = this.txContext.current();

    if (currentTx) {
      return await currentTx.transaction(async (nestedTx) => {
        return await this.txContext.run(nestedTx, fn);
      });
    }

    return await this.db.transaction(async (tx) => {
      return await this.txContext.run(tx as DBTransaction, fn);
    });
  }
}


