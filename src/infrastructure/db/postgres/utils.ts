import { bigint, integer, timestamp } from 'drizzle-orm/pg-core';

export const identity = integer().primaryKey().generatedAlwaysAsIdentity()
export const bigIdentity = bigint({ mode: 'number' }).primaryKey().generatedAlwaysAsIdentity()
export const timestamps = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  deletedAt: timestamp({ withTimezone: true })
}