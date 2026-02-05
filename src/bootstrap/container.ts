import { RefreshCommand, SendCodeCommand, VerifyCodeCommand } from '@application/auth/commands';
import { DeleteChatCommand, GetChatsQuery } from '@application/chat';
import { GetHistoryQuery, SendMessageCommand } from '@application/message';
import { db, PgTransactionContext, PgUnitOfWork } from '@infrastructure/db/postgres';
import {
  PgChatParticipantRepository,
  PgChatRepository,
  PgMessageEntityRepository,
  CachedPgMessageRepository,
  PgOtpCodeRepository,
  PgRefreshTokenRepository,
  PgUserRepository,
} from '@infrastructure/db/postgres/repositories';
import { JwtWebToken } from '@infrastructure/services/jwt';
import { MockVerificationCodeSender } from '@infrastructure/services/verification-code-sender';
import type { RealtimeGateway } from '@application/ports/realtime-gateway';
import { GetMeQuery } from '@application/auth/query';

const transactionContext = new PgTransactionContext();
const verificationCodeSender = new MockVerificationCodeSender();

export const jwt = new JwtWebToken();
export const unitOfWork = new PgUnitOfWork(db, transactionContext);

export const repositories = {
  user: new PgUserRepository(db, transactionContext),
  otpCode: new PgOtpCodeRepository(db, transactionContext),
  refreshToken: new PgRefreshTokenRepository(db, transactionContext),
  message: new CachedPgMessageRepository(db, transactionContext),
  messageEntity: new PgMessageEntityRepository(db, transactionContext),
  chat: new PgChatRepository(db, transactionContext),
  chatParticipant: new PgChatParticipantRepository(db, transactionContext),
}

export function initializeUseCases({
  realtimeGateway
}: {
  realtimeGateway: RealtimeGateway
}) {
  return {
    auth: {
      commands: {
        sendCode: new SendCodeCommand(
          repositories.otpCode,
          verificationCodeSender
        ),
        verifyCode: new VerifyCodeCommand(
          repositories.otpCode,
          repositories.user,
          jwt,
          repositories.refreshToken,
          unitOfWork,
        ),
        refresh: new RefreshCommand(
          jwt,
          repositories.refreshToken,
        )
      },
      queries: {
        getMe: new GetMeQuery(
          repositories.user,
        )
      }
    },

    message: {
      commands: {
        sendMessage: new SendMessageCommand(
          repositories.message,
          repositories.messageEntity,
          repositories.user,
          repositories.chat,
          repositories.chatParticipant,
          realtimeGateway,
          unitOfWork,
        )
      },
      queries: {
        getHistory: new GetHistoryQuery(
          repositories.message,
          repositories.chat,
          repositories.messageEntity,
        )
      }
    },

    chat: {
      commands: {
        deleteChat: new DeleteChatCommand(
          repositories.chat,
          repositories.chatParticipant,
          repositories.message,
          unitOfWork,
        )
      },
      queries: {
        getChats: new GetChatsQuery(
          repositories.chat,
          repositories.chatParticipant,
          repositories.user,
          repositories.message,
        )
      }
    }
  }
}

