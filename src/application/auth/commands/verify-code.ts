import type { VerifyCodeDto } from '../auth.dto'
import { type OtpCodeRepository, type OtpCodeVerifyError } from '@domain/otp-code'
import { hash } from '@application/common/lib/crypto'
import { type UserRepository } from '@domain/user'
import type { Jwt } from '../jwt'
import { RefreshToken, type RefreshTokenRepository } from '@domain/refresh-token'
import { err, ok, Result } from 'neverthrow'
import { safeParsePhoneNumber, type ParsePhoneNumberError } from '../utils'
import type { UnitOfWork } from '@application/common/types'

export type VerifyCodeError = OtpCodeVerifyError | ParsePhoneNumberError | { type: 'OtpCodeNotFoundError' }

export type VerifyCodeResult = Result<{
  accessToken: string;
  refreshToken: string;
}, VerifyCodeError>

export class VerifyCodeCommand {
  constructor(
    private readonly otpCodeRepository: OtpCodeRepository,
    private readonly userRepository: UserRepository,
    private readonly jwt: Jwt,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly unitOfWork: UnitOfWork,
  ) { }

  public async execute({
    phone,
    countryCode,
    code,
  }: VerifyCodeDto): Promise<VerifyCodeResult> {
    const parsedPhoneResult = safeParsePhoneNumber(phone, countryCode)

    if (parsedPhoneResult.isErr()) {
      return err(parsedPhoneResult.error)
    }

    const parsedPhone = parsedPhoneResult.value.number
    const otpCode = await this.otpCodeRepository.find({
      phone: parsedPhone,
    })

    if (!otpCode) {
      return err({ type: 'OtpCodeNotFoundError' })
    }

    const verifyResult = otpCode.verify(hash(code.toString()))

    if (verifyResult.isErr()) {
      if (verifyResult.error.type === 'OtpCodeMismatch') {
        await this.otpCodeRepository.save(otpCode)
        return err(verifyResult.error)
      }
      else {
        await this.otpCodeRepository.delete(otpCode.id)
        return err(verifyResult.error)
      }
    }

    return this.unitOfWork.transaction(async () => {
      const user = await this.userRepository.findOrCreateByPhone(parsedPhone)
      const accessToken = this.jwt.accessToken({ userId: user.id })
      const refreshToken = this.jwt.refreshToken({ userId: user.id })

      const refreshTokenEntity = RefreshToken.create({
        tokenHash: hash(refreshToken),
        userId: user.id,
      })

      await this.refreshTokenRepository.deleteAll(user.id)
      await this.refreshTokenRepository.create(refreshTokenEntity)
      await this.otpCodeRepository.delete(otpCode.id)

      return ok({
        accessToken,
        refreshToken,
      })
    })
  }
}