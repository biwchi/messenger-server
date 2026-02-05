import { OtpCode, type OtpCodeRepository, type OtpCodeRepositoryFindOptions } from '@domain/otp-code';
import type { DBClient, DBTransaction } from '../postgres.client';
import type { PgTransactionContext } from '../unit-of-work';
import { eq, type InferColumnsDataTypes } from 'drizzle-orm';
import { otpCodes } from '../schema';


export class PgOtpCodeRepository implements OtpCodeRepository {
  constructor(
    private readonly db: DBClient,
    private readonly txContext: PgTransactionContext,
  ) { }

  private get conn(): DBClient | DBTransaction {
    return this.txContext.currentOr(this.db);
  }

  private otpCodeSelect = {
    id: otpCodes.id,
    phone: otpCodes.phone,
    codeHash: otpCodes.codeHash,
    attempts: otpCodes.attempts,
    expiresAt: otpCodes.expiresAt,
  }

  private mapFromSelect = (result: InferColumnsDataTypes<typeof this.otpCodeSelect>) => {
    return OtpCode.create({
      id: result.id,
      phone: result.phone,
      codeHash: result.codeHash,
      attempts: result.attempts,
      expiresAt: result.expiresAt,
    })
  }


  public async create(otpCode: OtpCode): Promise<OtpCode> {
    const data = await this.conn
      .insert(otpCodes)
      .values({
        phone: otpCode.phone,
        codeHash: otpCode.codeHash,
        attempts: otpCode.getAttempts(),
        expiresAt: otpCode.expiresAt,
      })
      .returning({ id: otpCodes.id })
      .then(result => result[0])

    if (!data) {
      throw new Error('Failed to create otp code')
    }

    return OtpCode.create({
      id: data.id,
      phone: otpCode.phone,
      codeHash: otpCode.codeHash,
      attempts: otpCode.getAttempts(),
      expiresAt: otpCode.expiresAt,
    })
  }

  public async save(otpCode: OtpCode): Promise<OtpCode> {
    const data = await this.conn
      .update(otpCodes)
      .set({
        attempts: otpCode.getAttempts(),
        expiresAt: otpCode.expiresAt,
      })
      .where(eq(otpCodes.id, otpCode.id))

    if (data.rowCount === 0) {
      throw new Error('Failed to save otp code')
    }

    return otpCode
  }

  public async find(options: OtpCodeRepositoryFindOptions): Promise<OtpCode | null> {
    const data = await this.conn
      .select(this.otpCodeSelect)
      .from(otpCodes)
      .where(eq(otpCodes.phone, options.phone ?? ''))
      .limit(1)
      .then(result => result[0])

    if (!data) {
      return null
    }

    return this.mapFromSelect(data)
  }

  public async delete(id: number): Promise<void> {
    await this.conn
      .delete(otpCodes)
      .where(eq(otpCodes.id, id))
  }
}