import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, StrategyOptionsWithoutRequest } from 'passport-jwt';

import { JwtRuntimeService } from '../services/jwt-runtime.service';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';
import { extractAccessToken } from '../utils/jwt-access-token-extractor.util';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt-access') {
  constructor(private readonly jwtRuntime: JwtRuntimeService) {
    const options: StrategyOptionsWithoutRequest = {
      jwtFromRequest: extractAccessToken(),
      ignoreExpiration: false,
      secretOrKey: jwtRuntime.getAccessSecret(),
      issuer: jwtRuntime.getAccessIssuer(),
      audience: jwtRuntime.getAccessAudience(),
      passReqToCallback: false,
    };

    super(options);
  }

  validate(payload: AccessTokenPayload): AccessTokenPayload {
    // No DB call — just pass through
    return payload;
  }
}
