export interface VerificationCodeSendOptions {
  phone: string
  code: number
}

export interface VerificationCodeSender {
  send(options: VerificationCodeSendOptions): Promise<void>
}