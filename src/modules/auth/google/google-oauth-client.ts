import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import type { Env } from '../../../platform/config/env.schema.js';
import type { GoogleClient, GoogleProfile } from './google-client.js';

const SIGN_IN_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

// Only the field we read. z.jwt() checks it has a JWT's three dot-separated parts.
const tokenResponseSchema = z.object({ id_token: z.jwt() });

// The claims we use. Google's docs: sub is the permanent id, at most 255 characters, and name can be missing.
const idTokenClaimsSchema = z.object({
  sub: z.string().min(1).max(255),
  email: z.string().min(1),
  name: z.string().optional(),
});

@Injectable()
export class GoogleOAuthClient implements GoogleClient {
  private readonly logger = new Logger(GoogleOAuthClient.name);
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;

  constructor(config: ConfigService<Env, true>) {
    this.clientId = config.get('GOOGLE_CLIENT_ID', { infer: true });
    this.clientSecret = config.get('GOOGLE_CLIENT_SECRET', { infer: true });
    this.redirectUri = config.get('GOOGLE_REDIRECT_URI', { infer: true });
  }

  signInUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      // Google sends back a one-time code, not the user's details, so the details only travel server to server.
      response_type: 'code',
      // openid brings the id_token with the user's permanent id (sub); email and profile add the email and name.
      // Basic scopes only, so Google doesn't need to review the app before anyone can sign in.
      scope: 'openid email profile',
      // Google shows its account chooser every time. Without it, someone still signed in to Google goes straight
      // back in after signing out here, with no chance to pick another account.
      prompt: 'select_account',
      state,
    });
    return `${SIGN_IN_URL}?${params.toString()}`;
  }

  async exchangeCode(code: string): Promise<GoogleProfile | undefined> {
    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      // A URLSearchParams body goes out form-encoded, the format the token endpoint expects.
      body: new URLSearchParams({
        code,
        client_id: this.clientId,
        // Proves to Google that our server is asking, so nobody else can swap a code for our client.
        client_secret: this.clientSecret,
        // Must equal the one in the sign-in URL, or Google refuses the code.
        redirect_uri: this.redirectUri,
        grant_type: 'authorization_code',
      }),
      // A hung connection would otherwise hold the browser's login request open.
      signal: AbortSignal.timeout(10_000),
    });

    // 4xx: asking again with the same code can't help, so the login fails with a 400.
    if (response.status >= 400 && response.status < 500) {
      // Google's reason (e.g. invalid_grant) on one line, so CloudWatch keeps it as one log event.
      const reason = (await response.text()).replace(/\s+/g, ' ');
      this.logger.warn(
        `Google refused the code (${response.status}): ${reason}`,
      );
      return undefined;
    }
    // 5xx: Google's problem, so it surfaces as a 500.
    if (!response.ok) {
      throw new Error(`Google's token endpoint answered ${response.status}.`);
    }

    const { id_token: idToken } = tokenResponseSchema.parse(
      await response.json(),
    );
    // It came straight from Google over HTTPS in exchange for our secret, so Google's docs say we can
    // trust it without checking its signature. The middle part holds the claims as base64url JSON.
    const payload = Buffer.from(idToken.split('.')[1], 'base64url').toString(
      'utf8',
    );
    const claims = idTokenClaimsSchema.parse(JSON.parse(payload));
    return {
      googleSub: claims.sub,
      email: claims.email,
      name: claims.name ?? null,
    };
  }
}
