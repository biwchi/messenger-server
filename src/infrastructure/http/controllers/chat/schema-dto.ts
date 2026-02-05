import { t } from 'elysia';

export const chatDtoSchema = t.Object({
  id: t.Number(),
  type: t.String(),
  title: t.String(),
  photo: t.Nullable(t.Unknown()),
  lastMessageId: t.Nullable(t.Number()),
})