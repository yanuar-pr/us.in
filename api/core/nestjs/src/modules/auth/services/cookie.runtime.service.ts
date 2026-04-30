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

  isSecure(): boolean {
    return this.secure;
  }

  setRefreshTokenCookie(res: Response, refreshToken: string): void {
    res.cookie(AUTH_CONFIG.COOKIE_NAME, refreshToken, this.getRefreshTokenCookieOptions());
  }

  private getRefreshTokenCookieOptions(): CookieOptions {
    return {
      httpOnly: AUTH_CONFIG.COOKIE_HTTP_ONLY,
      secure: this.secure,
      sameSite: AUTH_CONFIG.COOKIE_SAME_SITE,
      path: '/',
      maxAge: ms(this.jwtRuntime.getRefreshExpiresIn()),
    };
  }
}
