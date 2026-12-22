import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { User } from './auth.dto.js';

// A request that got past AuthGuard, which put the signed-in user on it.
export type AuthenticatedRequest = Request & { user: User };

// Hands a handler the signed-in user. Only meaningful on routes behind @UseGuards(AuthGuard).
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): User =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
