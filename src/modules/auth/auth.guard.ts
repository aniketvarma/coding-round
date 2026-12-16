import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { readCookie, SESSION_COOKIE } from './auth.cookies.js';
import { AuthService } from './auth.service.js';
import type { AuthenticatedRequest } from './current-user.decorator.js';

// Lets a request through only with a live session, and leaves the user on it for @CurrentUser().
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = readCookie(request, SESSION_COOKIE);
    const user =
      token === undefined
        ? undefined
        : await this.authService.findUserBySessionToken(token);

    // A 401, not a redirect to the login page: fetch follows redirects silently, so the
    // frontend would never know. With a 401 it decides what to show.
    if (user === undefined) {
      throw new UnauthorizedException();
    }
    request.user = user;
    return true;
  }
}
