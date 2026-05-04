import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { JwtService } from '@nestjs/jwt';
import { createTestModule } from '../../helpers/test-module';
import { AccessTokenPayload } from '../../../src/modules/auth/interfaces/access-token-payload.interface';
import { RefreshTokenPayload } from '../../../src/modules/auth/interfaces/refresh-token-payload.interface';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
import ms from 'ms';
import { getData, getError } from '../../helpers/http/assert-response';
import { USERS } from '../../fixtures/users';
import { ENDPOINTS } from '../../constants/endpoints';
import { AUTH } from '../../constants/auth.constants';
import { APP_ERROR_CODES } from '../../../src/common/errors/app-error-codes';
import { AUTH_CONFIG } from '../../../src/modules/auth/constants/auth-config.constants';
import type { Response } from 'superagent';
import { DataSource } from 'typeorm';
import { RefreshSessionEntity } from '../../../src/modules/auth/entities/refresh-session.entity';

function extractRefreshTokenCookie(res: Response): string {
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

describe('Auth Login', () => {
  let app: INestApplication;
  let httpServer: Server;
  let jwtService: JwtService;
  let jwtRuntimeService: JwtRuntimeService;
  let dataSource: DataSource;
  let createdRefreshSessionJtis: string[] = [];

  const tom = USERS.TOM;

  beforeAll(async () => {
    const moduleRef = await createTestModule();
    app = await createTestApp(moduleRef);
    httpServer = app.getHttpServer() as Server;

    jwtService = moduleRef.get(JwtService);
    jwtRuntimeService = moduleRef.get(JwtRuntimeService);
    dataSource = moduleRef.get(DataSource);
  });

  afterEach(async () => {
    const refreshSessionRepository = dataSource.getRepository(RefreshSessionEntity);

    for (const jti of createdRefreshSessionJtis) {
      await refreshSessionRepository.delete({ jti });
    }

    createdRefreshSessionJtis = [];
  });

  afterAll(async () => {
    await shutdownTestApp(app);
  });

  it(`POST ${ENDPOINTS.AUTH.LOGIN} - success`, async () => {
    const res = await request(httpServer)
      .post(ENDPOINTS.AUTH.LOGIN)
      .send({
        username: tom.username,
        password: tom.password,
      })
      .expect(HttpStatus.OK);

    // ---- Body contract ----
    const data = getData(res);

    // access token
    expect(data).toHaveProperty(AUTH.RESPONSE.ACCESS_TOKEN);
    expect(typeof data[AUTH.RESPONSE.ACCESS_TOKEN]).toBe('string');
    const accessToken = data[AUTH.RESPONSE.ACCESS_TOKEN] as string;

    // user
    expect(data).toHaveProperty('user');
    expect(typeof data['user']).toBe('object');
    const user = data['user'] as Record<string, unknown>;

    expect(user).toHaveProperty('id');
    expect(typeof user['id']).toBe('string');

    expect(user).toHaveProperty('displayName');
    expect(typeof user['displayName']).toBe('string');
    expect(user['displayName']).toBe(tom.displayName);

    // ---- Decode access token ----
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
    expect(accessClaims['iss']).toBe(jwtRuntimeService.getAccessIssuer());
    expect(accessClaims['aud']).toBe(jwtRuntimeService.getAccessAudience());

    const accessPayload = decodedAccess as AccessTokenPayload;
    expect(accessClaims.sub).toBe(user['id']);
    expect(accessClaims.username).toBe(tom.username);
    expect(accessPayload.iat).toBeDefined();
    expect(accessPayload.exp).toBeDefined();

    // TTL validation (config correctness)
    const accessTtl = (accessPayload.exp as number) - (accessPayload.iat as number);

    const accessExpiresIn = jwtRuntimeService.getAccessExpiresIn();
    const expectedAccessTtl = ms(accessExpiresIn) / 1000;

    expect(accessTtl).toBe(expectedAccessTtl);

    // ---- Decode refresh token ----
    const refreshToken = extractRefreshTokenCookie(res);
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
    expect(refreshPayload.sub).toBe(user['id']);
    expect(typeof refreshPayload.jti).toBe('string');
    expect(refreshPayload.iss).toBe(jwtRuntimeService.getRefreshIssuer());
    expect(refreshPayload.aud).toBe(jwtRuntimeService.getRefreshAudience());
    expect(refreshPayload.iat).toBeDefined();
    expect(refreshPayload.exp).toBeDefined();
    createdRefreshSessionJtis.push(refreshPayload.jti);

    // TTL validation (config correctness)
    const refreshTtl = (refreshPayload.exp as number) - (refreshPayload.iat as number);

    const refreshExpiresIn = jwtRuntimeService.getRefreshExpiresIn();
    const expectedRefreshTtl = ms(refreshExpiresIn) / 1000;

    expect(refreshTtl).toBe(expectedRefreshTtl);
  });

  it(`POST ${ENDPOINTS.AUTH.LOGIN} - wrong password`, async () => {
    const res = await request(httpServer)
      .post(ENDPOINTS.AUTH.LOGIN)
      .send({
        username: tom.username,
        password: 'wrong-password',
      })
      .expect(HttpStatus.UNAUTHORIZED);

    const err = getError(res);
    expect(err.code).toBe(APP_ERROR_CODES.INVALID_CREDENTIALS);
  });
});
