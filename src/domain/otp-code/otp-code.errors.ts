import { DomainError } from '@domain/common/errors'

export class OtpCodeNotFoundError extends DomainError {
  constructor() {
    super('Otp code not found')
  }
}

export class OtpCodeExpiredError extends DomainError {
  constructor() {
    super('Otp code expired')
  }
}

export class OtpCodeMaxAttemptsReachedError extends DomainError {
  constructor() {
    super('Otp code max attempts reached')
  }
}

export class OtpCodeMismatchError extends DomainError {
  constructor() {
    super('Otp code mismatch')
  }
}