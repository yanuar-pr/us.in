import * as argon2 from 'argon2';
import { PasswordHasher } from './password-hasher.interface';
import {
  PASSWORD_ALGORITHMS,
  PASSWORD_HASH_PREFIX,
  PASSWORD_HASH_OPTIONS,
} from './constants/password.constants';

export class Argon2IdHasher implements PasswordHasher {
  readonly name = PASSWORD_ALGORITHMS.ARGON2ID;

  supports(hash: string): boolean {
    return hash.startsWith(PASSWORD_HASH_PREFIX.ARGON2ID);
  }

  async hash(plain: string): Promise<string> {
    return argon2.hash(plain, {
      type: argon2.argon2id,
      memoryCost: PASSWORD_HASH_OPTIONS.argon2id.memoryCost,
      timeCost: PASSWORD_HASH_OPTIONS.argon2id.timeCost,
      parallelism: PASSWORD_HASH_OPTIONS.argon2id.parallelism,
    });
  }

  async verify(hash: string, plain: string): Promise<boolean> {
    return argon2.verify(hash, plain);
  }
}
