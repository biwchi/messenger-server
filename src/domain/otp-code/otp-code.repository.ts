import type { PhoneNumber } from '@domain/common/types';
import type { OtpCode } from '.';

export interface OtpCodeRepositoryFindOptions {
  phone?: PhoneNumber
}

export interface OtpCodeRepository {
  create(otpCode: OtpCode): Promise<OtpCode>;
  save(otpCode: OtpCode): Promise<OtpCode>;
  find(options: OtpCodeRepositoryFindOptions): Promise<OtpCode | null>;
  delete(id: number): Promise<void>;
}