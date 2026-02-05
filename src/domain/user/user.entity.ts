import type { PhoneNumber } from '@domain/common/types';
import { temporaryId } from '@domain/common/utils';

export class User {
  constructor(
    public id: number,
    public phone: PhoneNumber,
    public firstName?: string,
    public username?: string,
    public lastName?: string,
  ) { }

  static create(params: {
    id?: number;
    phone: PhoneNumber;
    firstName?: string;
    username?: string;
    lastName?: string;
  }): User {
    return new User(
      params.id ?? temporaryId(),
      params.phone,
      params.firstName,
      params.username,
      params.lastName,
    )
  }

  public get title(): string {
    if (this.firstName || this.lastName) {
      return `${this.firstName}${this.lastName ? ` ${this.lastName}` : ''}`
    }

    return this.username ?? ''
  }
}