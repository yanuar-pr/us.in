import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, StrategyOptionsWithRequest } from 'passport-jwt';

import { JwtRuntimeService } from '../services/jwt-runtime.service';
import { RefreshTokenPayload } from '../interfaces/refresh-token-payload.interface';
import { extractRefreshToken } from '../utils/jwt-refresh-token-extractor.util';
import { RequestWithCookies } from '../interfaces/request-with-cookies.interface';
import { RefreshRequestUser } from '../interfaces/refresh-request-user.interface';
import { UnauthorizedException } from '../exceptions/auth.exceptions';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(private readonly jwtRuntime: JwtRuntimeService) {
    const options: StrategyOptionsWithRequest = {
      jwtFromRequest: extractRefreshToken,
      ignoreExpiration: false,
      secretOrKey: jwtRuntime.getRefreshSecret(),
      issuer: jwtRuntime.getRefreshIssuer(),
      audience: jwtRuntime.getRefreshAudience(),
      passReqToCallback: true,
    };

    super(options);
  }

  validate(req: RequestWithCookies, payload: RefreshTokenPayload): RefreshRequestUser {
    const refreshToken = extractRefreshToken(req);

    if (!refreshToken) {
      throw new UnauthorizedException();
    }

    return {
      ...payload,
      refreshToken,
    };
  }
}
