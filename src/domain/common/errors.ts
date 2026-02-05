export abstract class DomainError extends Error {
  protected readonly _kind: string = 'DomainError'
}