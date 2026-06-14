import { HttpStatus } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Server } from 'http';
import request, { Response } from 'supertest';
import { DataSource, Repository } from 'typeorm';
import { APP_ERROR_CODES } from '../../../src/common/errors/app-error-codes';
import { AUTH_CONFIG } from '../../../src/modules/auth/constants/auth-config.constants';
import { RefreshSessionEntity } from '../../../src/modules/auth/entities/refresh-session.entity';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
import { AUTH } from '../../constants/auth.constants';
import { ENDPOINTS } from '../../constants/endpoints';
import { extractAccessPayload } from '../../helpers/auth/extract-access-payload';
import { createE2eUserContext } from '../../helpers/e2e/create-e2e-user-context';
import { cleanupE2eApp, createE2eApp, shutdownE2eApp } from '../../helpers/e2e/e2e-app';
import { getError } from '../../helpers/http/assert-response';

describe('Auth Logout All', () => {
  let httpServer: Server;
  let jwtService: JwtService;
  let jwtRuntimeService: JwtRuntimeService;
  let refreshSessionsRepository: Repository<RefreshSessionEntity>;

  beforeAll(async () => {
    const e2eApp = await createE2eApp();
    httpServer = e2eApp.httpServer;

    jwtService = e2eApp.moduleRef.get(JwtService);
    jwtRuntimeService = e2eApp.moduleRef.get(JwtRuntimeService);
    refreshSessionsRepository = e2eApp.moduleRef
      .get(DataSource)
      .getRepository(RefreshSessionEntity);
  });

  afterEach(async () => {
    await cleanupE2eApp();
  });

  afterAll(async () => {
    await shutdownE2eApp();
  });

  it('should logout all sessions successfully', async () => {
    const tom = await createE2eUserContext({ httpServer, userKey: 'TOM', jwtService });
    const tomSecondSession = await createE2eUserContext({
      httpServer,
      userKey: 'TOM',
      jwtService,
    });
    const jerry = await createE2eUserContext({ httpServer, userKey: 'JERRY', jwtService });

    const res = await tom.request
      .post(ENDPOINTS.AUTH.LOGOUT_ALL)
      .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${tom.auth.refreshToken}`])
      .expect(HttpStatus.NO_CONTENT);

    expect(res.text).toBe('');
    expectRefreshCookieCleared(res);

    const tomSession = await refreshSessionsRepository.findOneByOrFail({
      jti: tom.auth.refreshPayload.jti,
    });
    const tomSecondRefreshSession = await refreshSessionsRepository.findOneByOrFail({
      jti: tomSecondSession.auth.refreshPayload.jti,
    });
    const jerrySession = await refreshSessionsRepository.findOneByOrFail({
      jti: jerry.auth.refreshPayload.jti,
    });

    expect(tomSession.revoked_at).not.toBeNull();
    expect(tomSecondRefreshSession.revoked_at).not.toBeNull();
    expect(jerrySession.revoked_at).toBeNull();
  });

  it('should return unauthorized when access token is missing', async () => {
    const res = await request(httpServer)
      .post(ENDPOINTS.AUTH.LOGOUT_ALL)
      .expect(HttpStatus.UNAUTHORIZED);

    const err = getError(res);
    expect(err.code).toBe(APP_ERROR_CODES.UNAUTHORIZED);
  });

  it('should return unauthorized when access token is invalid', async () => {
    const res = await request(httpServer)
      .post(ENDPOINTS.AUTH.LOGOUT_ALL)
      .set(AUTH.HEADER.AUTHORIZATION, `${AUTH.HEADER.SCHEME.BEARER} invalid.token.here`)
      .expect(HttpStatus.UNAUTHORIZED);

    const err = getError(res);
    expect(err.code).toBe(APP_ERROR_CODES.UNAUTHORIZED);
  });

  it('should return unauthorized when access token is expired', async () => {
    const tom = await createE2eUserContext({ httpServer, userKey: 'TOM', jwtService });
    const accessPayload = extractAccessPayload(tom.auth.accessToken, jwtService);
    const expiredAccessToken = jwtService.sign(
      {
        sub: accessPayload.sub,
        username: accessPayload.username,
      },
      {
        secret: jwtRuntimeService.getAccessSecret(),
        expiresIn: '0s',
        issuer: jwtRuntimeService.getAccessIssuer(),
        audience: jwtRuntimeService.getAccessAudience(),
      },
    );

    const res = await request(httpServer)
      .post(ENDPOINTS.AUTH.LOGOUT_ALL)
      .set(AUTH.HEADER.AUTHORIZATION, `${AUTH.HEADER.SCHEME.BEARER} ${expiredAccessToken}`)
      .expect(HttpStatus.UNAUTHORIZED);

    const err = getError(res);
    expect(err.code).toBe(APP_ERROR_CODES.TOKEN_EXPIRED);
  });

  it('should ignore user without active sessions', async () => {
    const tom = await createE2eUserContext({ httpServer, userKey: 'TOM', jwtService });

    await refreshSessionsRepository.update(
      { user_id: tom.user.id },
      {
        revoked_at: new Date(),
      },
    );

    const res = await tom.request
      .post(ENDPOINTS.AUTH.LOGOUT_ALL)
      .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${tom.auth.refreshToken}`])
      .expect(HttpStatus.NO_CONTENT);

    expect(res.text).toBe('');
    expectRefreshCookieCleared(res);
  });
});

function expectRefreshCookieCleared(res: Response): void {
  expect(res.headers).toHaveProperty('set-cookie');
  const setCookieHeader = res.headers['set-cookie'] as unknown;

  expect(Array.isArray(setCookieHeader)).toBe(true);

  const setCookie = Array.isArray(setCookieHeader)
    ? setCookieHeader.filter((cookie): cookie is string => typeof cookie === 'string')
    : [];

  const cookiePrefix = `${AUTH_CONFIG.COOKIE_NAME}=`;
  const refreshTokenCookie = setCookie.find((cookie) => cookie.startsWith(cookiePrefix)) ?? '';

  expect(refreshTokenCookie).not.toBe('');
  expect(refreshTokenCookie).toContain(`${AUTH_CONFIG.COOKIE_NAME}=;`);
  expect(refreshTokenCookie).toContain('Path=/');
  expect(refreshTokenCookie).toContain('Expires=Thu, 01 Jan 1970 00:00:00 GMT');
}
