import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthRepository } from './auth.repository.js';
import { AuthService } from './auth.service.js';
import { GOOGLE_CLIENT } from './google/google-client.js';
import { GoogleOAuthClient } from './google/google-oauth-client.js';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthRepository,
    // Always the real Google. Tests swap it with overrideProvider(GOOGLE_CLIENT); an env switch
    // instead could turn a fake login on in production, letting anyone sign in as anyone.
    { provide: GOOGLE_CLIENT, useClass: GoogleOAuthClient },
  ],
  // AuthGuard is built inside whichever module uses it, so that module needs AuthService from here.
  exports: [AuthService],
})
export class AuthModule {}
