import ms from 'ms';
import { RefreshTokenPayload } from '../../../src/modules/auth/interfaces/refresh-token-payload.interface';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';

export function assertRefreshPayload(
  refreshPayload: RefreshTokenPayload,
  expectedUserId: string,
  jwtRuntimeService: JwtRuntimeService,
): void {
  expect(refreshPayload.sub).toBe(expectedUserId);
  expect(typeof refreshPayload.jti).toBe('string');
  expect(refreshPayload.iss).toBe(jwtRuntimeService.getRefreshIssuer());
  expect(refreshPayload.aud).toBe(jwtRuntimeService.getRefreshAudience());

  expect(typeof refreshPayload.iat).toBe('number');
  expect(refreshPayload.iat).toBeGreaterThan(0);

  expect(typeof refreshPayload.exp).toBe('number');
  expect(refreshPayload.exp).toBeGreaterThan(0);

  // TTL validation (config correctness)
  const ttl = (refreshPayload.exp as number) - (refreshPayload.iat as number);

  const expiresIn = jwtRuntimeService.getRefreshExpiresIn();
  const expectedTtl = ms(expiresIn) / 1000;

  expect(ttl).toBe(expectedTtl);
}
