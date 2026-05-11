import { JwtService } from '@nestjs/jwt';
import { RefreshTokenPayload } from '../../../src/modules/auth/interfaces/refresh-token-payload.interface';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';

export function extractRefreshPayload(
  refreshToken: string,
  userId: string,
  jwtService: JwtService,
  jwtRuntimeService: JwtRuntimeService,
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

  const refreshPayload = decodedRefresh as RefreshTokenPayload;
  expect(refreshPayload.sub).toBe(userId);
  expect(typeof refreshPayload.jti).toBe('string');
  expect(refreshPayload.iss).toBe(jwtRuntimeService.getRefreshIssuer());
  expect(refreshPayload.aud).toBe(jwtRuntimeService.getRefreshAudience());
  expect(refreshPayload.iat).toBeDefined();
  expect(refreshPayload.exp).toBeDefined();

  return refreshPayload;
}
