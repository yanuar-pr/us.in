import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, StrategyOptionsWithoutRequest } from 'passport-jwt';

import { JwtRuntimeService } from '../services/jwt-runtime.service';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';
import { extractJwt } from '../utils/jwt-extractor.util';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private readonly jwtRuntime: JwtRuntimeService) {
    const options: StrategyOptionsWithoutRequest = {
      jwtFromRequest: extractJwt(),
      ignoreExpiration: false,
      secretOrKey: jwtRuntime.getAccessSecret(),
      issuer: jwtRuntime.getAccessIssuer(),
      audience: jwtRuntime.getAccessAudience(),
      passReqToCallback: false,
    };

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    super(options);
  }

  validate(payload: AccessTokenPayload): AccessTokenPayload {
    // No DB call — just pass through
    return payload;
  }
}
