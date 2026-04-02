import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CookieRuntimeService {
  private readonly secure: boolean;

  constructor(config: ConfigService) {
    this.secure = config.getOrThrow<boolean>('auth.cookie.secure');
  }

  isSecure(): boolean {
    return this.secure;
  }
}
