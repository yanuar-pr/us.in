import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { StringValue } from 'ms';

@Injectable()
export class JwtRuntimeService {
  private readonly accessExpiresIn: StringValue;
  private readonly accessSecret: string;
  private readonly accessIssuer: string;
  private readonly accessAudience: string;

  private readonly refreshExpiresIn: StringValue;
  private readonly refreshRotateBeforeExpiresIn: StringValue;
  private readonly refreshSecret: string;
  private readonly refreshIssuer: string;
  private readonly refreshAudience: string;

  constructor(config: ConfigService) {
    // Access
    this.accessExpiresIn = config.getOrThrow<StringValue>('jwt.access.expiresIn');
    this.accessSecret = config.getOrThrow<string>('jwt.access.secret');
    this.accessIssuer = config.getOrThrow<string>('jwt.access.issuer');
    this.accessAudience = config.getOrThrow<string>('jwt.access.audience');

    // Refresh
    this.refreshExpiresIn = config.getOrThrow<StringValue>('jwt.refresh.expiresIn');
    this.refreshRotateBeforeExpiresIn = config.getOrThrow<StringValue>(
      'jwt.refresh.rotateBeforeExpiresIn',
    );
    this.refreshSecret = config.getOrThrow<string>('jwt.refresh.secret');
    this.refreshIssuer = config.getOrThrow<string>('jwt.refresh.issuer');
    this.refreshAudience = config.getOrThrow<string>('jwt.refresh.audience');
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

  // Refresh

  getRefreshExpiresIn(): StringValue {
    return this.refreshExpiresIn;
  }

  getRefreshRotateBeforeExpiresIn(): StringValue {
    return this.refreshRotateBeforeExpiresIn;
  }

  getRefreshSecret(): string {
    return this.refreshSecret;
  }

  getRefreshIssuer(): string {
    return this.refreshIssuer;
  }

  getRefreshAudience(): string {
    return this.refreshAudience;
  }
}
