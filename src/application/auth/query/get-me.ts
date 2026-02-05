import type { UserRepository } from '@domain/user';
import { err, ok, type Result } from 'neverthrow';
import type { GetMeDto } from '../auth.dto';


export type GetMeResult = Result<
  GetMeDto,
  { type: 'UserNotFoundError' }
>

export class GetMeQuery {
  constructor(
    private readonly userRepository: UserRepository
  ) { }

  public async execute(userId: number): Promise<GetMeResult> {
    const user = await this.userRepository.findById(userId)

    if (!user) {
      return err({ type: 'UserNotFoundError' })
    }

    return ok({
      id: user.id,
      username: user.username ?? null,
      firstName: user.firstName ?? null,
      lastName: user.lastName ?? null,
    })
  }
}