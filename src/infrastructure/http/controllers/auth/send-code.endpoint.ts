import type { SendCodeCommand } from '@application/auth/commands';
import Elysia from 'elysia';
import { status, t } from 'elysia';

export const sendCodeEndpoint = (sendCode: SendCodeCommand) => {
  return new Elysia()
    .post('/send-code', async ({ body }) => {
      const result = await sendCode.execute(body)

      if (result.isErr()) {
        switch (result.error.type) {
          case 'InvalidCountryCodeError':
          case 'InvalidPhoneNumberError':
            return status(400, {
              summary: 'Invalid country code or phone number',
            })
          case 'ParseError': {
            return status(400, {
              summary: 'Invalid phone number, parse error',
              detail: result.error.cause.message,
            })
          }
          case 'UnknownError': {
            return status(500, {
              summary: 'Unknown error',
              detail: result.error.cause,
            })
          }
        }
      }

      return status(200)
    }, {
      response: {
        400: t.Object({
          summary: t.Union([
            t.Literal('Invalid country code or phone number'),
            t.Literal('Invalid phone number, parse error'),
          ]),
          detail: t.Optional(t.String()),
        }),
        500: t.Object({
          summary: t.Literal('Unknown error'),
          detail: t.String(),
        }),
      },
      body: t.Object({
        phone: t.String({ examples: ['+998901234567', '+7 901 234 56 78'] }),
        countryCode: t.String({ examples: ['RU', 'EU'] }),
      }),
      detail: {
        summary: 'Send verification code',
        description: 'Send a code to the user\'s phone to verify their identity and login or register',
        tags: ['Auth']
      }
    })
}