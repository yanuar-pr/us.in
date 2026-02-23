import * as argon2 from 'argon2';
import { PasswordHasher } from './password-hasher.interface';

export class Argon2IdHasher implements PasswordHasher {
  readonly name = 'argon2id';

  supports(hash: string): boolean {
    return hash.startsWith('$argon2id$');
  }

  async hash(plain: string): Promise<string> {
    return argon2.hash(plain, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });
  }

  async verify(hash: string, plain: string): Promise<boolean> {
    return argon2.verify(hash, plain);
  }
}
