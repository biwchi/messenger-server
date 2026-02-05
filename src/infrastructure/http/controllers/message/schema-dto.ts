import { peerSchema } from '@infrastructure/http/shared/schema';
import { t } from 'elysia';

const messageEntitySchema = t.Object({
  type: t.Union([
    t.Literal('bold'),
    t.Literal('italic'),
    t.Literal('underline'),
    t.Literal('strikethrough'),
    t.Literal('spoiler'),
    t.Literal('url'),
    t.Literal('text-link'),
    t.Literal('mention'),
    t.Literal('custom-emoji'),
  ]),
  offset: t.Number(),
  length: t.Number(),
  url: t.Optional(t.String()),
  userId: t.Optional(t.Number()),
  customEmojiId: t.Optional(t.Number()),
})

export const sendMessageSchema = t.Object({
  text: t.String(),
  chatId: peerSchema,
  entities: t.Optional(t.Array(messageEntitySchema)),
  replyToMessageId: t.Optional(t.Number()),
})

export const messageDtoSchema = t.Object({
  id: t.Number(),
  chatId: t.Number(),
  senderId: t.Number(),
  text: t.String(),
  createdAt: t.String(),
  editedAt: t.Optional(t.String()),
  entities: t.Optional(t.Array(messageEntitySchema)),
})