import type { RepositoryFindOptions } from '@domain/common/types';
import type { User } from '.';

export interface UserRepositoryFindOptions extends RepositoryFindOptions {
  phone?: string
}

export interface UserRepository {
  findById(id: number): Promise<User | null>;
  find(options: UserRepositoryFindOptions): Promise<User[]>;
  findOrCreateByPhone(phone: string): Promise<User>;
  create(user: User): Promise<User>;
}