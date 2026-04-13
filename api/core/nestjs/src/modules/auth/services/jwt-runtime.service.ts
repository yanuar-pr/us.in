import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { StringValue } from 'ms';

@Injectable()
export class JwtRuntimeService {
  private readonly accessExpiresIn: StringValue;
  private readonly accessSecret: string;
  private readonly accessIssuer: string;
  private readonly accessAudience: string;

  constructor(config: ConfigService) {
    // Access
    this.accessExpiresIn = config.getOrThrow<StringValue>('jwt.accessToken.expiresIn');
    this.accessSecret = config.getOrThrow<string>('jwt.accessToken.secret');
    this.accessIssuer = config.getOrThrow<string>('jwt.accessToken.issuer');
    this.accessAudience = config.getOrThrow<string>('jwt.accessToken.audience');
  }

  // Access

  getAccessExpiresIn(): StringValue {
    return this.accessExpiresIn;
  }

  getAccessSecret(): string {
    return this.accessSecret;
  }

  getAccessIssuer(): string {
    return this.accessIssuer;
  }

  getAccessAudience(): string {
    return this.accessAudience;
  }
}
