import { integer, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core';
import { users } from './user.schema';

export const refreshTokens = pgTable('refresh_tokens', {
  tokenHash: varchar().notNull(),
  expiresAt: timestamp().notNull(),
  userId: integer().references(() => users.id).notNull(),
})