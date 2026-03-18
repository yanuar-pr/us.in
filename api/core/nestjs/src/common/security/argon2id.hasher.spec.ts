import { Argon2IdHasher } from './argon2id.hasher';

describe('Argon2IdHasher', () => {
  const hasher = new Argon2IdHasher();
  const password = 'test-password';

  it('should verify correct password', async () => {
    const hash = await hasher.hash(password);
    const result = await hasher.verify(hash, password);
    expect(result).toBe(true);
  });

  it('should return false for incorrect password', async () => {
    const hash = await hasher.hash(password);
    const result = await hasher.verify(hash, 'wrong-password');
    expect(result).toBe(false);
  });
});
