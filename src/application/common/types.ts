export interface UnitOfWork {
  /**
   * Executes a repository calls within a transaction
  **/
  transaction<T = void>(fn: () => Promise<T>): Promise<T>;
}

export interface FileDto {
  id: number;
  size: number;
  url: string;
}

export type Peer = {
  type: 'user' | 'group' | 'channel',
  id: number,
}