import { JwtService } from '@nestjs/jwt';
import { RefreshTokenPayload } from '../../../src/modules/auth/interfaces/refresh-token-payload.interface';

export function extractRefreshPayload(
  refreshToken: string,
  jwtService: JwtService,
): RefreshTokenPayload {
  const decodedRefresh = jwtService.decode<unknown>(refreshToken);

  expect(decodedRefresh).not.toBeNull();
  expect(typeof decodedRefresh).toBe('object');
  expect(decodedRefresh).toHaveProperty('sub');
  expect(decodedRefresh).toHaveProperty('jti');
  expect(decodedRefresh).toHaveProperty('iat');
  expect(decodedRefresh).toHaveProperty('exp');
  expect(decodedRefresh).toHaveProperty('iss');
  expect(decodedRefresh).toHaveProperty('aud');

  const refreshClaims = decodedRefresh as Record<string, unknown>;
  expect(typeof refreshClaims['sub']).toBe('string');
  expect(typeof refreshClaims['jti']).toBe('string');
  expect(typeof refreshClaims['iss']).toBe('string');
  expect(typeof refreshClaims['aud']).toBe('string');
  expect(refreshClaims['iat']).toBeDefined();
  expect(refreshClaims['exp']).toBeDefined();

  const refreshPayload = decodedRefresh as RefreshTokenPayload;

  return refreshPayload;
}
