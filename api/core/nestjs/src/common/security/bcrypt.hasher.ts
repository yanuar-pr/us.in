import * as bcrypt from 'bcrypt';
import { PasswordHasher } from './password-hasher.interface';
import {
  PASSWORD_ALGORITHMS,
  PASSWORD_HASH_PREFIX,
  PASSWORD_HASH_OPTIONS,
} from './constants/password.constants';

export class BcryptHasher implements PasswordHasher {
  readonly name = PASSWORD_ALGORITHMS.BCRYPT;

  supports(hash: string): boolean {
    return PASSWORD_HASH_PREFIX.BCRYPT.some((prefix) => hash.startsWith(prefix));
  }

  async hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, PASSWORD_HASH_OPTIONS.bcrypt.saltRounds);
  }

  async verify(hash: string, plain: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
