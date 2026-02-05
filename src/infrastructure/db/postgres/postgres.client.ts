import { drizzle } from 'drizzle-orm/node-postgres'
import type { PgTransaction } from 'drizzle-orm/pg-core'
import type { ExtractTablesWithRelations } from 'drizzle-orm'
import type { NodePgQueryResultHKT } from 'drizzle-orm/node-postgres'
import * as schema from './schema'
import { Pool } from 'pg'

const port = Number.isNaN(Number(process.env.POSTGRES_PORT))
  ? 5432
  : Number(Bun.env.POSTGRES_PORT)

export const pgConfig = {
  user: Bun.env.POSTGRES_USER || 'postgres',
  password: Bun.env.POSTGRES_PASSWORD || 'password',
  host: Bun.env.POSTGRES_HOST || 'localhost',
  database: Bun.env.POSTGRES_DB || 'postgres',
  port,
  ssl: Bun.env.APP_MODE === 'DEV' ? false : true,
}

export const db = drizzle({
  client: new Pool(pgConfig),
  casing: 'snake_case',
  schema,
})

export type DBClient = typeof db
export type DBTransaction = PgTransaction<
  NodePgQueryResultHKT,
  typeof schema,
  ExtractTablesWithRelations<typeof schema>
>