import { pgTable, varchar } from 'drizzle-orm/pg-core';
import { identity, timestamps } from '../utils';

export const users = pgTable('users', {
  id: identity,
  phone: varchar({ length: 15 }).notNull().unique(),
  firstName: varchar(),
  lastName: varchar(),
  username: varchar(),
  ...timestamps
})