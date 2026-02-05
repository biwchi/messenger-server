import {
  User,
  type UserRepository,
  type UserRepositoryFindOptions,
} from '@domain/user';
import type { DBClient, DBTransaction } from '../postgres.client';
import { users } from '../schema';
import { eq } from 'drizzle-orm';
import type { InferColumnsDataTypes } from 'drizzle-orm';
import type { PgTransactionContext } from '../unit-of-work';

export class PgUserRepository implements UserRepository {
  constructor(
    private readonly db: DBClient,
    private readonly txContext: PgTransactionContext,
  ) { }

  private get conn(): DBClient | DBTransaction {
    return this.txContext.currentOr(this.db);
  }

  private userSelect = {
    id: users.id,
    phone: users.phone,
    firstName: users.firstName,
    username: users.username,
    lastName: users.lastName,
  }

  private mapFromSelect = (result: InferColumnsDataTypes<typeof this.userSelect>) => {
    return User.create({
      id: result.id,
      phone: result.phone,
      firstName: result.firstName ?? undefined,
      username: result.username ?? undefined,
      lastName: result.lastName ?? undefined,
    })
  }

  public async find(options: UserRepositoryFindOptions): Promise<User[]> {
    const data = await this.conn
      .select(this.userSelect)
      .from(users)
      .where(eq(users.phone, options.phone ?? ''))
      .limit(options.limit ?? -1)
      .offset(options.offset ?? 0)

    return data.map(this.mapFromSelect)
  }

  public async findOrCreateByPhone(phone: string): Promise<User> {
    const user = await this
      .find({ phone, limit: 1 })
      .then(users => users[0])

    return user ?? this.create(User.create({ phone }))
  }

  public async create(user: User): Promise<User> {
    const data = await this.conn
      .insert(users)
      .values({
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
      })
      .returning(this.userSelect)
      .then(users => users[0])

    if (!data) {
      throw new Error('Failed to create user')
    }

    return this.mapFromSelect(data)
  }

  public async findById(id: number): Promise<User | null> {
    const data = await this.conn
      .select(this.userSelect)
      .from(users)
      .where(eq(users.id, id))
      .limit(1)
      .then(result => result[0])

    return data ? this.mapFromSelect(data) : null
  }
}