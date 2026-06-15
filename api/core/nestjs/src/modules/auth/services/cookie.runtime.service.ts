import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CookieOptions, Response } from 'express';
import { AUTH_CONFIG } from '../constants/auth-config.constants';
import { JwtRuntimeService } from './jwt-runtime.service';
import ms from 'ms';

@Injectable()
export class CookieRuntimeService {
  private readonly secure: boolean;

  constructor(
    config: ConfigService,
    private readonly jwtRuntime: JwtRuntimeService,
  ) {
    this.secure = config.getOrThrow<boolean>('cookie.secure');
  }

  setRefreshTokenCookie(res: Response, refreshToken: string): void {
    res.cookie(AUTH_CONFIG.COOKIE_NAME, refreshToken, this.getRefreshTokenCookieOptions());
  }

  clearRefreshTokenCookie(res: Response): void {
    res.clearCookie(AUTH_CONFIG.COOKIE_NAME, this.getBaseRefreshTokenCookieOptions());
  }

  private getBaseRefreshTokenCookieOptions(): CookieOptions {
    return {
      httpOnly: AUTH_CONFIG.COOKIE_HTTP_ONLY,
      secure: this.secure,
      sameSite: AUTH_CONFIG.COOKIE_SAME_SITE,
      path: '/',
    };
  }

  private getRefreshTokenCookieOptions(): CookieOptions {
    return {
      ...this.getBaseRefreshTokenCookieOptions(),
      maxAge: ms(this.jwtRuntime.getRefreshExpiresIn()),
    };
  }
}
