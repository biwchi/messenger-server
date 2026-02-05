import type { PhoneNumber } from '@domain/common/types';
import { temporaryId } from '@domain/common/utils';
import { err, ok, Result } from 'neverthrow';

export type OtpCodeVerifyError =
  { type: 'OtpCodeExpired' } |
  { type: 'OtpCodeMaxAttemptsReached' } |
  { type: 'OtpCodeMismatch' }

export class OtpCode {
  private static readonly MAX_VERIFICATION_ATTEMPTS = 3;
  private static readonly EXPIRATION_TIME = 10 * 60 * 1000;

  constructor(
    public id: number,
    public phone: PhoneNumber,
    public codeHash: string,
    public expiresAt: Date,
    private attempts: number = 0,
  ) { }

  static create(params: {
    id?: number;
    phone: PhoneNumber;
    codeHash: string;
    expiresAt?: Date;
    attempts?: number;
  }): OtpCode {
    return new OtpCode(
      params.id ?? temporaryId(),
      params.phone,
      params.codeHash,
      params.expiresAt ?? new Date(Date.now() + this.EXPIRATION_TIME),
      params.attempts ?? 0,
    )
  }

  static generateCode(): number {
    return Math.floor(100000 + Math.random() * 900000);
  }

  public isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  public isMaxAttemptsReached(): boolean {
    return this.attempts >= OtpCode.MAX_VERIFICATION_ATTEMPTS;
  }

  public verify(inputHash: string): Result<void, OtpCodeVerifyError> {
    if (this.isExpired()) {
      return err({ type: 'OtpCodeExpired' })
    }

    if (this.isMaxAttemptsReached()) {
      return err({ type: 'OtpCodeMaxAttemptsReached' })
    }

    const result = this.incrementAttempts()

    if (result.isErr()) {
      return result
    }

    if (this.codeHash !== inputHash) {
      return err({ type: 'OtpCodeMismatch' })
    }

    return ok()
  }

  public incrementAttempts(): Result<void, { type: 'OtpCodeMaxAttemptsReached' }> {
    if (this.isMaxAttemptsReached()) {
      return err({ type: 'OtpCodeMaxAttemptsReached' })
    }

    this.attempts++
    return ok()
  }

  public getAttempts(): number {
    return this.attempts;
  }
}