import type { ChatParticipant } from './chat-participant.entity';

export interface ChatParticipantRepositoryFindOptions {
  chatId?: number;
  userId?: number;
}

export interface ChatParticipantRepository {
  find(options: ChatParticipantRepositoryFindOptions): Promise<ChatParticipant[]>;
  findOne(chatId: number, userId: number): Promise<ChatParticipant | null>;
  findNextDirectParticipant(chatId: number, userId: number): Promise<ChatParticipant | null>;
  create(participant: ChatParticipant): Promise<ChatParticipant>;
  update(participant: ChatParticipant): Promise<ChatParticipant>;
  delete(chatId: number, userId: number): Promise<void>;
}