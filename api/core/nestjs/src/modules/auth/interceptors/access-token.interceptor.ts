import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import type { Response } from 'express';
import { CookieRuntimeService } from '../services/cookie.runtime.service';
import { AUTH_CONSTANTS, AUTH_ERRORS } from '../auth.constants';
import { LoginResult } from '../interfaces/login-result.interface';

@Injectable()
export class AccessTokenInterceptor implements NestInterceptor<LoginResult, unknown> {
  constructor(private readonly cookieRuntime: CookieRuntimeService) {}

  intercept(context: ExecutionContext, next: CallHandler<LoginResult>): Observable<any> {
    const res = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((data) => {
        // Type-safe
        if (!data || !data.token || !data.user) {
          throw new Error(AUTH_ERRORS.INVALID_LOGIN_RESPONSE);
        }

        res.cookie(AUTH_CONSTANTS.COOKIE_NAME, data.token, {
          httpOnly: AUTH_CONSTANTS.COOKIE_HTTP_ONLY,
          secure: this.cookieRuntime.isSecure(),
          sameSite: AUTH_CONSTANTS.COOKIE_SAME_SITE,
        });

        // Explicitly return user only
        return data.user;
      }),
    );
  }
}
