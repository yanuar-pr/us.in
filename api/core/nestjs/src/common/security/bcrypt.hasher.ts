import * as bcrypt from 'bcrypt';
import { PasswordHasher } from './password-hasher.interface';

export class BcryptHasher implements PasswordHasher {
  readonly name = 'bcrypt';

  supports(hash: string): boolean {
    return hash.startsWith('$2a$') || hash.startsWith('$2b$') || hash.startsWith('$2y$');
  }

  async hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, 10);
  }

  async verify(hash: string, plain: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
