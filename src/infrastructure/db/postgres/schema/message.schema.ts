import { bigint, integer, pgTable, text, timestamp, varchar } from 'drizzle-orm/pg-core';
import { bigIdentity, timestamps } from '../utils';
import { chats } from './chat.schema';
import { users } from './user.schema';

const messageEntityTypes = ['bold', 'italic', 'underline', 'strikethrough', 'spoiler', 'url', 'text-link', 'mention', 'custom-emoji'] as const;

export const messages = pgTable('message', {
  id: bigIdentity,
  chatId: integer().notNull().references(() => chats.id),
  senderUserId: integer().references(() => users.id),
  senderChatId: integer().references(() => chats.id),
  text: text(),
  replyToMessageId: bigint({ mode: 'number' }),
  createdAt: timestamps.createdAt,
  editedAt: timestamp({ withTimezone: true })
})

export const messageEntities = pgTable('message_entities', {
  id: bigIdentity,
  messageId: bigint({ mode: 'number' }).notNull().references(() => messages.id),
  type: varchar({ enum: messageEntityTypes }).notNull(),
  offset: integer().notNull(),
  length: integer().notNull(),
  url: text(),
  userId: integer().references(() => users.id),
})