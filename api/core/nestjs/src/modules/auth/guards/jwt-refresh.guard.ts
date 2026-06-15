import { ExecutionContext, Injectable } from '@nestjs/common';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { AuthGuard } from '@nestjs/passport';
import { TokenExpiredException, UnauthorizedException } from '../exceptions/auth.exceptions';
import { RefreshTokenPayload } from '../interfaces/refresh-token-payload.interface';

@Injectable()
export class JwtRefreshGuard extends AuthGuard('jwt-refresh') {
  handleRequest<TUser = RefreshTokenPayload>(
    err: any,
    user: any,
    info: any,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    context: ExecutionContext,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    status?: any,
  ): TUser {
    if (info instanceof TokenExpiredError) {
      throw new TokenExpiredException();
    }

    if (info instanceof JsonWebTokenError) {
      throw new UnauthorizedException();
    }

    if (info) {
      throw new UnauthorizedException();
    }

    if (err) {
      throw err;
    }

    if (!user) {
      throw new UnauthorizedException();
    }

    return user as TUser;
  }
}
