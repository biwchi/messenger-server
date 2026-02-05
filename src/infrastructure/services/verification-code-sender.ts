import type { VerificationCodeSender, VerificationCodeSendOptions } from '@application/auth';

export class MockVerificationCodeSender implements VerificationCodeSender {
  public async send(options: VerificationCodeSendOptions): Promise<void> {
    console.info(`Sending verification code to ${options.phone}: ${options.code}`);
  }
}