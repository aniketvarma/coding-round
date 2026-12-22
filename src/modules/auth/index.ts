export { AuthModule } from './auth.module.js';
export { AuthGuard } from './auth.guard.js';
export { CurrentUser } from './current-user.decorator.js';
export type { User } from './auth.dto.js';
// The e2e tests swap Google for a fake, and write sessions the way a real login does.
export {
  GOOGLE_CLIENT,
  type GoogleClient,
  type GoogleProfile,
} from './google/google-client.js';
export { hashToken, randomToken } from './session-token.js';
