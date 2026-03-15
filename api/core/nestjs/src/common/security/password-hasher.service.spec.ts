import { PasswordHasherService } from './password-hasher.service';
import { Argon2IdHasher } from './argon2id.hasher';

describe('PasswordHasherService', () => {
  const service = new PasswordHasherService();

  it('should resolve argon2id from hash', async () => {
    const hasher = new Argon2IdHasher();
    const hash = await hasher.hash('test');
    const resolved = service.getByHash(hash);
    expect(resolved.name).toBe('argon2id');
  });

  it('should throw for unsupported hash format', () => {
    expect(() => service.getByHash('unsupported-hash')).toThrow();
  });
});
