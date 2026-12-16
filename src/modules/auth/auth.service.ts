import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import type { User } from './auth.dto.js';
import { AuthRepository } from './auth.repository.js';
import { GOOGLE_CLIENT, type GoogleClient } from './google/google-client.js';
import { hashToken, randomToken } from './session-token.js';

// Counted from login and never extended, so even a stolen cookie stops working within 30 days.
const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
// The person can't fix any of the causes, so they all get the same advice.
const SIGN_IN_FAILED = 'Sign-in failed. Please try again.';

@Injectable()
export class AuthService {
  constructor(
    @Inject(GOOGLE_CLIENT) private readonly google: GoogleClient,
    private readonly authRepository: AuthRepository,
  ) {}

  // A fresh state for every login. The controller keeps a copy in a cookie, and the callback refuses
  // a state that doesn't match it, so a login can only finish in the browser that started it.
  startLogin(): { signInUrl: string; state: string } {
    const state = randomToken();
    return { signInUrl: this.google.signInUrl(state), state };
  }

  // Returns the session token for the cookie. The database only ever sees its hash.
  async finishLogin(login: {
    code: string;
    state: string;
    expectedState: string | undefined;
  }): Promise<{ token: string; expiresAt: Date }> {
    // No cookie, or a different state: this login didn't start in this browser (login CSRF).
    if (
      login.expectedState === undefined ||
      login.state !== login.expectedState
    ) {
      throw new BadRequestException(SIGN_IN_FAILED);
    }

    const profile = await this.google.exchangeCode(login.code);
    if (profile === undefined) {
      throw new BadRequestException(SIGN_IN_FAILED);
    }

    const userId = await this.authRepository.upsertUser(profile);
    const token = randomToken();
    const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
    await this.authRepository.createSession({
      tokenHash: hashToken(token),
      userId,
      expiresAt,
    });
    return { token, expiresAt };
  }

  // The table only knows the token's hash, so the cookie's token is hashed before the lookup.
  async findUserBySessionToken(token: string): Promise<User | undefined> {
    return this.authRepository.findUserBySessionHash(hashToken(token));
  }

  // Deleting the row ends the session at once, even for a copied cookie, which a JWT can't do.
  // No token means no session, and that's already the goal, so it isn't an error.
  async logout(token: string | undefined): Promise<void> {
    if (token !== undefined) {
      await this.authRepository.deleteSession(hashToken(token));
    }
  }
}
