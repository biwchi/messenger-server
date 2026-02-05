import { bigint, boolean, integer, pgTable, varchar } from 'drizzle-orm/pg-core';
import { bigIdentity, identity, timestamps } from '../utils';
import { users } from './user.schema';
import { messages } from './message.schema';

const chatType = ['direct', 'group', 'channel'] as const
const chatParticipantRole = ['admin', 'member'] as const

export const chats = pgTable('chats', {
  id: identity,
  type: varchar({ length: 16, enum: chatType }).notNull(),
  directKey: varchar(),
  title: varchar(),
  ...timestamps
})

export const chatParticipants = pgTable('chat_participants', {
  id: bigIdentity,
  chatId: integer().notNull().references(() => chats.id),
  userId: integer().notNull().references(() => users.id),
  role: varchar({ length: 16, enum: chatParticipantRole }).notNull(),
  isMuted: boolean().notNull().default(false),
  isArchived: boolean().notNull().default(false),
  isPinned: boolean().notNull().default(false),
  isHidden: boolean().notNull().default(false),
  clearedUpToMessageId: bigint({ mode: 'number' }).references(() => messages.id),
  lastReadMessageId: bigint({ mode: 'number' }).references(() => messages.id),
})