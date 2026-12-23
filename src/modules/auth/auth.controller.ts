import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Redirect,
  Req,
  Res,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBadRequestResponse,
  ApiFoundResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { CookieOptions, Request, Response } from 'express';
import type { Env } from '../../platform/config/env.schema.js';
import { API_PREFIX } from '../../platform/http/api-prefix.js';
import { readCookie, SESSION_COOKIE, STATE_COOKIE } from './auth.cookies.js';
import {
  type GoogleCallbackQuery,
  googleCallbackQuerySchema,
  type MeResponse,
  meResponseSchema,
  type User,
} from './auth.dto.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { CurrentUser } from './current-user.decorator.js';

// Long enough to sign in, short enough that an abandoned login can't be finished much later.
const STATE_MAX_AGE_MS = 10 * 60 * 1000;

// The browser path of this controller's Google routes. Only the callback, under it, needs the state back.
const STATE_COOKIE_PATH = `/${API_PREFIX}/auth/google`;

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  private readonly isProduction: boolean;
  private readonly loginRedirectUrl: string;

  constructor(
    private readonly authService: AuthService,
    config: ConfigService<Env, true>,
  ) {
    this.isProduction =
      config.get('NODE_ENV', { infer: true }) === 'production';
    this.loginRedirectUrl = config.get('LOGIN_REDIRECT_URL', { infer: true });
  }

  @Get('google')
  // Nest answers 302 to the url this method returns.
  @Redirect()
  @ApiOperation({
    summary: 'Start Sign in with Google',
    description:
      "Open it in the browser's address bar. Swagger's Try it out can't follow a redirect to Google.",
  })
  @ApiFoundResponse({
    description:
      "Redirects to Google's sign-in page and sets the oauth_state cookie.",
  })
  startGoogleLogin(@Res({ passthrough: true }) res: Response): {
    url: string;
  } {
    const { signInUrl, state } = this.authService.startLogin();
    res.cookie(STATE_COOKIE, state, {
      ...this.cookieOptions(STATE_COOKIE_PATH),
      maxAge: STATE_MAX_AGE_MS,
    });
    return { url: signInUrl };
  }

  @Get('google/callback')
  @Redirect()
  @ApiOperation({
    summary: 'Finish Sign in with Google',
    description:
      'Google sends the browser here after sign-in; nothing else should call it.',
  })
  @ApiFoundResponse({
    description:
      'Signed in: sets the session cookie and redirects to LOGIN_REDIRECT_URL.',
  })
  @ApiBadRequestResponse({
    description:
      "Sign-in failed: cancelled, a state that doesn't match the cookie, or a code Google refused.",
  })
  async finishGoogleLogin(
    @Query({ schema: googleCallbackQuerySchema }) query: GoogleCallbackQuery,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ url: string }> {
    const session = await this.authService.finishLogin({
      code: query.code,
      state: query.state,
      expectedState: readCookie(req, STATE_COOKIE),
    });
    // The state is single-use: once it's cleared, a replayed callback fails the state check.
    res.clearCookie(STATE_COOKIE, this.cookieOptions(STATE_COOKIE_PATH));
    res.cookie(SESSION_COOKIE, session.token, {
      ...this.cookieOptions('/'),
      expires: session.expiresAt,
    });
    return { url: this.loginRedirectUrl };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  @SerializeOptions({ schema: meResponseSchema })
  @ApiOkResponse({
    description: 'The signed-in user.',
    standardSchema: meResponseSchema,
  })
  @ApiUnauthorizedResponse({
    description: 'No session cookie, or the session is unknown or expired.',
  })
  me(@CurrentUser() user: User): MeResponse {
    return { data: user };
  }

  // POST, not GET: SameSite=Lax still sends the cookie when a link on another site opens one of our
  // pages, so a GET logout would let any site sign people out. Other sites' POSTs arrive without it.
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({
    description: 'Signed out, or there was no session to end.',
  })
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.authService.logout(readCookie(req, SESSION_COOKIE));
    res.clearCookie(SESSION_COOKIE, this.cookieOptions('/'));
  }

  // HttpOnly: page scripts can't read it. SameSite=Lax: the browser still sends it when Google redirects
  // back to us, but not with other sites' form posts. Secure only in production, because Safari drops
  // Secure cookies on http://localhost.
  private cookieOptions(path: string): CookieOptions {
    return { httpOnly: true, sameSite: 'lax', secure: this.isProduction, path };
  }
}
