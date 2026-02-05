export abstract class AppError extends Error {
  public readonly kind: string

  constructor(message: string, kind: string) {
    super(message)
    this.kind = kind
  }
}