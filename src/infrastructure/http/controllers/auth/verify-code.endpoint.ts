import type { VerifyCodeCommand } from '@application/auth/commands';
import Elysia from 'elysia';
import { status, t } from 'elysia';

export function verifyCodeEndpoint(verifyCode: VerifyCodeCommand) {
  return new Elysia()
    .post('/verify-code', async ({ body }) => {
      const result = await verifyCode.execute(body)

      if (result.isErr()) {
        switch (result.error.type) {
          case 'OtpCodeExpired':
            return status(400, {
              summary: 'Code expired',
            })
          case 'OtpCodeMaxAttemptsReached':
            return status(400, {
              summary: 'Max verification attempts reached',
            })
          case 'OtpCodeMismatch':
            return status(400, {
              summary: 'Verification code mismatch',
            })
          case 'OtpCodeNotFoundError':
            return status(404, {
              summary: 'This phone number is not waiting for verification',
            })
          case 'InvalidCountryCodeError':
          case 'InvalidPhoneNumberError':
            return status(400, {
              summary: 'Invalid country code or phone number',
            })
          case 'ParseError':
            return status(400, {
              summary: 'Invalid phone number, parse error',
              detail: result.error.cause.message,
            })
          case 'UnknownError':
            return status(500, {
              summary: 'Unknown error',
              detail: result.error.cause,
            })
        }
      }

      return status(200, result.value)
    }, {
      body: t.Object({
        phone: t.String({ examples: ['+79991234567', '+7 (999) 123-45-67'] }),
        countryCode: t.String({ examples: ['RU', 'KZ'] }),
        code: t.Number({ examples: [123456] }),
      }),
      response: {
        400: t.Object({
          summary: t.Union([
            t.Literal('Code expired'),
            t.Literal('Max verification attempts reached'),
            t.Literal('Verification code mismatch'),
            t.Literal('Invalid country code or phone number'),
            t.Literal('Invalid phone number, parse error'),
          ]),
        }),
        404: t.Object({
          summary: t.Literal('This phone number is not waiting for verification'),
        }),
        500: t.Object({
          summary: t.Literal('Unknown error'),
          detail: t.Any(),
        }),
        200: t.Object({
          accessToken: t.String(),
          refreshToken: t.String(),
        })
      },
      detail: {
        summary: 'Verify verification code',
        description: 'Verify the verification code sent to the user\'s phone',
        tags: ['Auth']
      }
    })

}