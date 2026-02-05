import { temporaryId } from '@domain/common/utils';
import { CryptoHasher } from 'bun';

export type ChatType = 'direct' | 'group' | 'channel';

export interface ChatUpdateParams {
  id?: number;
}

export class Chat {
  constructor(
    public id: number,
    public type: ChatType,
    public title?: string,
    public photo?: unknown,
    public directKey?: string
  ) { }

  static create(params: {
    type: ChatType;
    title?: string;
    photo?: unknown;
    directKey?: string;
  } & ChatUpdateParams): Chat {
    return new Chat(
      params.id ?? temporaryId(),
      params.type,
      params.title,
      params.photo,
    );
  }

  static makeDirectKey(user1Id: number, user2Id: number): string {
    const [a, b] = [user1Id, user2Id].sort((a, b) => a - b);
    return new CryptoHasher('sha256').update(`${a}:${b}`).digest('hex')
  }

  public update(params: ChatUpdateParams): Chat {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        (this as any)[key] = value
      }
    })

    return this
  }
}