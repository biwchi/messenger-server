import { setupHttp } from '@infrastructure/http';
import { setupWs } from '@infrastructure/http/ws';
import { initializeUseCases, jwt } from './container';

const port = process.env.APP_PORT ? Number(process.env.APP_PORT) : 3000
const wsPort = process.env.WS_PORT ? Number(process.env.WS_PORT) : 3001

export async function bootstrap() {
  const ws = setupWs({ port: wsPort, jwt })

  const useCases = initializeUseCases({
    realtimeGateway: ws
  })

  setupHttp({
    jwt,
    port,
    dependencies: {
      getChats: useCases.chat.queries.getChats,
      getMe: useCases.auth.queries.getMe,
      sendCode: useCases.auth.commands.sendCode,
      verifyCode: useCases.auth.commands.verifyCode,
      refresh: useCases.auth.commands.refresh,
      sendMessage: useCases.message.commands.sendMessage,
      getHistory: useCases.message.queries.getHistory,
    },
  })
}