import { ExecutionContext, Injectable } from '@nestjs/common';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { AuthGuard } from '@nestjs/passport';
import { TokenExpiredException, UnauthorizedException } from '../exceptions/auth.exceptions';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';

@Injectable()
export class JwtAccessGuard extends AuthGuard('jwt-access') {
  handleRequest<TUser = AccessTokenPayload>(
    err: any,
    user: any,
    info: any,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    context: ExecutionContext,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    status?: any,
  ): TUser {
    // Token expired
    if (info instanceof TokenExpiredError) {
      throw new TokenExpiredException();
    }

    // Invalid token
    if (info instanceof JsonWebTokenError) {
      throw new UnauthorizedException();
    }

    // Missing token
    if (info) {
      throw new UnauthorizedException();
    }

    // Passport internal error
    if (err) {
      throw err;
    }

    // No user (should not happen normally, but safe fallback)
    if (!user) {
      throw new UnauthorizedException();
    }

    return user as TUser;
  }
}
