import Elysia from 'elysia';
import { createAuthController, createChatController, createMessageController } from './controllers';
import cors from '@elysiajs/cors';
import { errorsHandler } from './shared/errors';
import openapi from '@elysiajs/openapi';
import type { MergedUnion } from '@shared/types';
import type { Jwt } from '@application/auth';

const controllerFactories = [
  createAuthController,
  createMessageController,
  createChatController
]

type Dependencies = MergedUnion<Parameters<typeof controllerFactories[number]>[number]>

interface SetupHttpConfig {
  port: number
  dependencies: Dependencies
  jwt: Jwt
}

export function setupHttp({ dependencies, port, jwt }: SetupHttpConfig) {
  const user = createAuthController(dependencies)
  const message = createMessageController(dependencies)
  const chat = createChatController(dependencies)

  return new Elysia()
    .use(openapi({
      documentation: {
        info: {
          title: 'Messenger API',
          version: '0.0.1',
          description: 'API for the Messenger app',
        },
      },
    }))
    .use(cors())
    .use(errorsHandler)
    .state({
      jwtService: jwt
    })
    .group('/api', app => app
      .use(user)
      .use(message)
      .use(chat)
    )
    .listen(port, (server) => {
      console.info(`Server is running on port ${port}`)
      console.info(`Documentation is running on http://${server.hostname}:${server.port}/openapi`)
    })
}

export type HttpInstanceStore = {
  jwtService?: Jwt
}