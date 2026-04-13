import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { StringValue } from 'ms';

@Injectable()
export class JwtRuntimeService {
  private readonly expiresIn: StringValue;
  private readonly secret: string;
  private readonly issuer: string;
  private readonly audience: string;

  constructor(config: ConfigService) {
    this.expiresIn = config.getOrThrow<StringValue>('jwt.accessToken.expiresIn');
    this.secret = config.getOrThrow<string>('jwt.accessToken.secret');
    this.issuer = config.getOrThrow<string>('jwt.accessToken.issuer');
    this.audience = config.getOrThrow<string>('jwt.accessToken.audience');
  }

  getExpiresIn(): StringValue {
    return this.expiresIn;
  }

  getSecret(): string {
    return this.secret;
  }

  getIssuer(): string {
    return this.issuer;
  }

  getAudience(): string {
    return this.audience;
  }
}
