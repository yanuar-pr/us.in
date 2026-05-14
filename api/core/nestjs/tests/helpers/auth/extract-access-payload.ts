import { JwtService } from '@nestjs/jwt';
import { AccessTokenPayload } from '../../../src/modules/auth/interfaces/access-token-payload.interface';

export function extractAccessPayload(
  accessToken: string,
  jwtService: JwtService,
): AccessTokenPayload {
  const decodedAccess = jwtService.decode<unknown>(accessToken);

  expect(decodedAccess).not.toBeNull();
  expect(typeof decodedAccess).toBe('object');
  expect(decodedAccess).toHaveProperty('sub');
  expect(decodedAccess).toHaveProperty('username');
  expect(decodedAccess).toHaveProperty('iat');
  expect(decodedAccess).toHaveProperty('exp');
  expect(decodedAccess).toHaveProperty('iss');
  expect(decodedAccess).toHaveProperty('aud');

  const accessClaims = decodedAccess as Record<string, unknown>;
  expect(typeof accessClaims['sub']).toBe('string');
  expect(typeof accessClaims['username']).toBe('string');
  expect(typeof accessClaims['iss']).toBe('string');
  expect(typeof accessClaims['aud']).toBe('string');
  expect(accessClaims['iat']).toBeDefined();
  expect(accessClaims['exp']).toBeDefined();

  const accessPayload = decodedAccess as AccessTokenPayload;

  return accessPayload;
}
