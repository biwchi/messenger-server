import { integer, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core';
import { identity, timestamps } from '../utils';

export const otpCodes = pgTable('otp_codes', {
  id: identity,
  phone: varchar({ length: 15 }).notNull().unique(),
  codeHash: varchar({ length: 64 }).notNull(),
  attempts: integer().notNull().default(0),
  expiresAt: timestamp().notNull(),
  ...timestamps,
})