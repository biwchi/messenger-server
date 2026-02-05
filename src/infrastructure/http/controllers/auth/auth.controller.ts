import type { RefreshCommand, SendCodeCommand, VerifyCodeCommand } from '@application/auth/commands';
import Elysia from 'elysia';
import { sendCodeEndpoint } from './send-code.endpoint';
import { verifyCodeEndpoint } from './verify-code.endpoint';
import { refreshEndpoint } from './refresh.endpoint';
import { getMeEndpoint } from './get-me.endpoint';
import type { GetMeQuery } from '@application/auth/query';

export const createAuthController = ({ sendCode, verifyCode, refresh, getMe }: {
  sendCode: SendCodeCommand
  verifyCode: VerifyCodeCommand
  refresh: RefreshCommand
  getMe: GetMeQuery
}) => {
  return new Elysia({ prefix: '/auth' })
    .use(sendCodeEndpoint(sendCode))
    .use(verifyCodeEndpoint(verifyCode))
    .use(refreshEndpoint(refresh))
    .use(getMeEndpoint(getMe))
}