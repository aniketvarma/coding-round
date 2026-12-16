import type { Request } from 'express';

export const SESSION_COOKIE = 'session';
export const STATE_COOKIE = 'oauth_state';

// cookie-parser fills req.cookies. Anything but a string means the browser didn't send that cookie.
export function readCookie(req: Request, name: string): string | undefined {
  const value: unknown = req.cookies[name];
  return typeof value === 'string' ? value : undefined;
}
