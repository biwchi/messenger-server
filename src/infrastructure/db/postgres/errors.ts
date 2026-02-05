export class PgDatabaseError extends Error {
  public override name = 'PgDatabaseError'
  public code?: string

  constructor(error: Error & { code?: string }) {
    super('Database error')
    this.code = error.code
  }
}