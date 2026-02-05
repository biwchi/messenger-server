import { isSupportedCountry, ParseError, parsePhoneNumber, type PhoneNumber } from 'libphonenumber-js/min';
import { err, ok, type Result } from 'neverthrow';


export type InvalidCountryCodeError = { type: 'InvalidCountryCodeError' }
export type InvalidPhoneNumberError = { type: 'InvalidPhoneNumberError' }

export type ParsePhoneNumberError =
  InvalidCountryCodeError |
  InvalidPhoneNumberError |
  { type: 'ParseError', cause: ParseError } |
  { type: 'UnknownError', cause: unknown }


export function safeParsePhoneNumber(phone: string, countryCode: string): Result<PhoneNumber, ParsePhoneNumberError> {
  if (!isSupportedCountry(countryCode)) {
    return err({ type: 'InvalidCountryCodeError' })
  }

  try {
    const parsedPhone = parsePhoneNumber(phone, countryCode)

    if (!parsedPhone.isValid()) {
      return err({ type: 'InvalidPhoneNumberError' })
    }

    return ok(parsedPhone)
  } catch (error) {
    if (error instanceof ParseError) {
      return err({ type: 'ParseError', cause: error })
    }

    return err({ type: 'UnknownError', cause: error })
  }

}