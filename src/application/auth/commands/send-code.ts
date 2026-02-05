import type { SendCodeDto } from '../auth.dto'
import { OtpCode, type OtpCodeRepository } from '@domain/otp-code'
import { hash } from '@application/common/lib/crypto'
import type { VerificationCodeSender } from '../verification-code-sender'
import { err, ok, type Result } from 'neverthrow'
import { safeParsePhoneNumber, type ParsePhoneNumberError } from '../utils'

type SendCodeError = ParsePhoneNumberError
type SendCodeResult = Result<void, SendCodeError>

export class SendCodeCommand {
  constructor(
    private readonly otpCodeRepository: OtpCodeRepository,
    private readonly verificationCodeSender: VerificationCodeSender,
  ) { }

  public async execute({ phone, countryCode }: SendCodeDto): Promise<SendCodeResult> {
    const parsedPhoneResult = safeParsePhoneNumber(phone, countryCode)

    if (parsedPhoneResult.isErr()) {
      return err(parsedPhoneResult.error)
    }

    const existing = await this.otpCodeRepository.find({
      phone: parsedPhoneResult.value.number
    })

    if (existing) {
      await this.otpCodeRepository.delete(existing.id)
    }

    const code = OtpCode.generateCode()
    const otpCode = OtpCode.create({
      codeHash: hash(code.toString()),
      phone: parsedPhoneResult.value.number,
    })

    await this.otpCodeRepository.create(otpCode)
    await this.verificationCodeSender.send({
      code,
      phone: parsedPhoneResult.value.number,
    })

    return ok()
  }
}