import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { StringValue } from 'ms';

@Injectable()
export class JwtRuntimeService {
  private readonly expiresIn: StringValue;
  private readonly secret: string;

  constructor(config: ConfigService) {
    this.expiresIn = config.getOrThrow<StringValue>('jwt.accessToken.expiresIn');
    this.secret = config.getOrThrow<string>('jwt.secret');
  }

  getExpiresIn(): StringValue {
    return this.expiresIn;
  }

  getSecret(): string {
    return this.secret;
  }
}
