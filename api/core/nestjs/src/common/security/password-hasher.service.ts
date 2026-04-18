import { Injectable } from '@nestjs/common';
import { PasswordHasher } from './password-hasher.interface';
import { BcryptHasher } from './bcrypt.hasher';
import { Argon2IdHasher } from './argon2id.hasher';
import { PASSWORD_DEFAULT_ALGORITHM } from './constants/password.constants';
import { UnsupportedHashFormatException } from './exceptions/password.exception';

@Injectable()
export class PasswordHasherService {
  private readonly hashers: PasswordHasher[] = [new Argon2IdHasher(), new BcryptHasher()];

  getByHash(hash: string): PasswordHasher {
    const hasher = this.hashers.find((h) => h.supports(hash));
    if (!hasher) {
      // throw new Error(PASSWORD_ERRORS.UNSUPPORTED_HASH_FORMAT);
      throw new UnsupportedHashFormatException(hash);
    }

    return hasher;
  }

  getDefault(): PasswordHasher {
    return this.hashers.find((h) => h.name === PASSWORD_DEFAULT_ALGORITHM)!;
  }
}
