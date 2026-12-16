import { Inject, Injectable } from '@nestjs/common';
import { DATABASE, type Database } from '../../platform/database/database.js';
import type { User } from './auth.dto.js';
import type { GoogleProfile } from './google/google-client.js';

@Injectable()
export class AuthRepository {
  constructor(@Inject(DATABASE) private readonly sql: Database) {}

  // One row per Google account: a returning user keeps their id and gets their latest email and name.
  async upsertUser(profile: GoogleProfile): Promise<string> {
    const [user] = await this.sql<{ id: string }[]>`
      INSERT INTO users (google_sub, email, name)
      VALUES (${profile.googleSub}, ${profile.email}, ${profile.name})
      ON CONFLICT (google_sub) DO UPDATE
      SET email = EXCLUDED.email, name = EXCLUDED.name, updated_at = now()
      RETURNING id
    `;
    return user.id;
  }

  async createSession(session: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
  }): Promise<void> {
    await this.sql`
      INSERT INTO sessions (token_hash, user_id, expires_at)
      VALUES (${session.tokenHash}, ${session.userId}::uuid, ${session.expiresAt})
    `;
  }

  // An expired session counts as no session. Its row stays until a cleanup job exists.
  async findUserBySessionHash(tokenHash: string): Promise<User | undefined> {
    const [user] = await this.sql<User[]>`
      SELECT users.id, users.email, users.name
      FROM sessions
      JOIN users ON users.id = sessions.user_id
      WHERE sessions.token_hash = ${tokenHash} AND sessions.expires_at > now()
    `;
    return user;
  }

  async deleteSession(tokenHash: string): Promise<void> {
    await this.sql`DELETE FROM sessions WHERE token_hash = ${tokenHash}`;
  }
}
