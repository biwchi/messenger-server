import { defineConfig } from 'drizzle-kit'
import { pgConfig } from './postgres.client'

export default defineConfig({
  out: './drizzle',
  schema: './src/infrastructure/db/postgres/schema',
  dialect: 'postgresql',
  casing: 'snake_case',
  dbCredentials: pgConfig,
})