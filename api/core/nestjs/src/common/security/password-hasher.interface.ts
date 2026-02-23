/**
 * PasswordHasher intentionally exposes both hash() and verify().
 *
 * Reason:
 * - Login currently uses verify() only
 * - hash() is required for:
 *   - future password rotation
 *   - algorithm upgrades (bcrypt → argon2id)
 *   - avoiding interface breaking changes
 *
 * No registration or mutation logic is implemented in v1.
 */
export interface PasswordHasher {
  readonly name: 'bcrypt' | 'argon2id';

  hash(plain: string): Promise<string>;
  verify(hash: string, plain: string): Promise<boolean>;
  supports(hash: string): boolean;
}
