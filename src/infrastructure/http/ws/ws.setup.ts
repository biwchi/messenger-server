import type { Jwt } from '@application/auth'
import { WsGateway } from './ws.gateway'

export function setupWs({ port, jwt }: {
  jwt: Jwt
  port: number
}) {
  return new WsGateway(jwt)
    .listen(port)
}