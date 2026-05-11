import { Response } from 'supertest';
import { AUTH_CONFIG } from '../../../src/modules/auth/constants/auth-config.constants';

export function extractRefreshToken(res: Response): string {
  expect(res.headers).toHaveProperty('set-cookie');
  const setCookieHeader = res.headers['set-cookie'] as unknown;

  expect(Array.isArray(setCookieHeader)).toBe(true);

  const setCookie = Array.isArray(setCookieHeader)
    ? setCookieHeader.filter((cookie): cookie is string => typeof cookie === 'string')
    : [];
  expect(setCookie).not.toHaveLength(0);

  const cookiePrefix = `${AUTH_CONFIG.COOKIE_NAME}=`;
  const refreshTokenCookie = setCookie.find((cookie) => cookie.startsWith(cookiePrefix)) ?? '';

  expect(refreshTokenCookie).toBeTruthy();
  expect(refreshTokenCookie).toContain('HttpOnly');
  expect(refreshTokenCookie).toContain('Path=/');

  const sameSiteCookieAttribute = `SameSite=${AUTH_CONFIG.COOKIE_SAME_SITE}`;
  expect(refreshTokenCookie.toLowerCase()).toContain(sameSiteCookieAttribute.toLowerCase());

  const [nameValue = ''] = refreshTokenCookie.split(';');
  const refreshToken = nameValue.slice(cookiePrefix.length);

  expect(typeof refreshToken).toBe('string');
  expect(refreshToken).toBeTruthy();

  return refreshToken;
}
