import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { EmailVerificationMailer, VerifyEmailMail } from './email-verification.mailer.js';
import { UsersModule } from '../users/users.module.js';

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [AuthService, EmailVerificationMailer, VerifyEmailMail]
})
export class AuthModule {}
