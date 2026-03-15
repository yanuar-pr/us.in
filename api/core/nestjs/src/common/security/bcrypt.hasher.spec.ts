import { BcryptHasher } from './bcrypt.hasher';

describe('BcryptHasher', () => {
  const hasher = new BcryptHasher();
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
