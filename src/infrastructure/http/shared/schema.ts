import { t } from 'elysia';

export const peerSchema = t.Object({
  type: t.Union([t.Literal('user'), t.Literal('group'), t.Literal('channel')]),
  id: t.Number(),
})

export const unauthorizedResponseSchema = t.Object({
  summary: t.Literal('Unauthorized'),
})