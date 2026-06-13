import ms from 'ms';
import { AccessTokenPayload } from '../../../src/modules/auth/interfaces/access-token-payload.interface';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';

export function assertAccessPayload(
  accessPayload: AccessTokenPayload,
  expectedUserId: string,
  expectedUsername: string,
  jwtRuntimeService: JwtRuntimeService,
): void {
  expect(accessPayload.sub).toBe(expectedUserId);
  expect(accessPayload.username).toBe(expectedUsername);
  expect(accessPayload.iss).toBe(jwtRuntimeService.getAccessIssuer());
  expect(accessPayload.aud).toBe(jwtRuntimeService.getAccessAudience());

  expect(typeof accessPayload.iat).toBe('number');
  expect(accessPayload.iat).toBeGreaterThan(0);

  expect(typeof accessPayload.exp).toBe('number');
  expect(accessPayload.exp).toBeGreaterThan(0);

  // TTL validation (config correctness)
  const ttl = (accessPayload.exp as number) - (accessPayload.iat as number);

  const expiresIn = jwtRuntimeService.getAccessExpiresIn();
  const expectedTtl = ms(expiresIn) / 1000;

  expect(ttl).toBe(expectedTtl);
}
