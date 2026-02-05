import type { RepositoryFindOptions } from '../common/types';
import type { Chat, ChatType } from '.';

export interface ChatRepositoryFindOptions extends RepositoryFindOptions {
  type?: ChatType
  directKey?: string
  isHidden?: boolean
}

export interface ChatRepository {
  find(options: ChatRepositoryFindOptions): Promise<Chat[]>;
  findWhereUserIsParticipantAndNotHidden(userId: number): Promise<Chat[]>;
  create(chat: Chat): Promise<Chat>;
  update(chat: Chat): Promise<Chat>;
  delete(id: number): Promise<void>;
}