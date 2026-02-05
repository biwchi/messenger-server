import type { Jwt } from '@application/auth';
import type { Peer } from '@application/common/types';
import type { RealtimeChatEmit, RealtimeChatListEmit, RealtimeGateway } from '@application/ports/realtime-gateway';
import { validateJwt } from '@infrastructure/common/jwt-validator';
import { Err } from 'neverthrow';
import { Server } from 'socket.io';

export class WsGateway implements RealtimeGateway {
  private readonly io: Server

  private rooms = {
    chat: (peer: Peer) => `chat:${peer.type}:${peer.id}`,
    chatList: (userId: number) => `chatList:${userId}`
  }

  constructor(jwtService: Jwt) {
    this.io = new Server({
    })

    this.io.on('connection', (socket) => {
      console.log('a user connected')
    })

    this.io.use((socket, next) => {
      const authorization = socket.handshake.auth.token
      const result = validateJwt(authorization, jwtService)

      if (result.isErr()) {
        switch (result.error.type) {
          case 'UnauthorizedError':
          case 'VerifyTokenError':
            return next(new Error('Unauthorized'))
        }
      }

      return next()
    })
  }

  public async emitToChat(chatId: Peer, emit: RealtimeChatEmit): Promise<void> {
    this.io.to(this.rooms.chat(chatId)).emit(emit.type, emit.data)
  }

  public async emitToChatList(userId: number, emit: RealtimeChatListEmit): Promise<void> {
    this.io.to(this.rooms.chatList(userId)).emit(emit.type, emit.data)
  }

  public listen(port: number) {
    this.io.listen(port)
    console.log(`WebSocket server is running on port ${port}`)

    return this
  }
}