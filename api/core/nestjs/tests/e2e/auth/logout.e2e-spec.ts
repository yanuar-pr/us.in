import { HttpStatus } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Server } from 'http';
import request, { Response } from 'supertest';
import { DataSource, Repository } from 'typeorm';
import { RefreshSessionEntity } from '../../../src/modules/auth/entities/refresh-session.entity';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
import { AUTH_CONFIG } from '../../../src/modules/auth/constants/auth-config.constants';
import { ENDPOINTS } from '../../constants/endpoints';
import { createE2eUserContext } from '../../helpers/e2e/create-e2e-user-context';
import { cleanupE2eApp, createE2eApp, shutdownE2eApp } from '../../helpers/e2e/e2e-app';
import { getData } from '../../helpers/http/assert-response';

describe('Auth Logout', () => {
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

  it('should logout successfully', async () => {
    const tom = await createE2eUserContext({ httpServer, userKey: 'TOM', jwtService });

    const res = await tom.request
      .post(ENDPOINTS.AUTH.LOGOUT)
      .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${tom.auth.refreshToken}`])
      .expect(HttpStatus.OK);

    expectLogoutResponse(res);
    expectRefreshCookieCleared(res);

    const refreshSession = await refreshSessionsRepository.findOneByOrFail({
      jti: tom.auth.refreshPayload.jti,
    });

    expect(refreshSession.revoked_at).not.toBeNull();
    expect(refreshSession.replaced_by_jti).toBeNull();
  });

  it('should logout expired refresh token', async () => {
    const tom = await createE2eUserContext({ httpServer, userKey: 'TOM', jwtService });
    const expiredRefreshToken = jwtService.sign(
      {
        sub: tom.auth.refreshPayload.sub,
        jti: tom.auth.refreshPayload.jti,
      },
      {
        secret: jwtRuntimeService.getRefreshSecret(),
        expiresIn: '0s',
        issuer: jwtRuntimeService.getRefreshIssuer(),
        audience: jwtRuntimeService.getRefreshAudience(),
      },
    );

    const res = await tom.request
      .post(ENDPOINTS.AUTH.LOGOUT)
      .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${expiredRefreshToken}`])
      .expect(HttpStatus.OK);

    expectLogoutResponse(res);
    expectRefreshCookieCleared(res);

    const refreshSession = await refreshSessionsRepository.findOneByOrFail({
      jti: tom.auth.refreshPayload.jti,
    });

    expect(refreshSession.revoked_at).not.toBeNull();
    expect(refreshSession.replaced_by_jti).toBeNull();
  });

  it('should ignore already revoked session', async () => {
    const tom = await createE2eUserContext({ httpServer, userKey: 'TOM', jwtService });
    const alreadyRevokedAt = new Date('2026-01-01T00:00:00.000Z');
    const refreshSession = await refreshSessionsRepository.findOneByOrFail({
      jti: tom.auth.refreshPayload.jti,
    });

    refreshSession.revoked_at = alreadyRevokedAt;
    await refreshSessionsRepository.save(refreshSession);

    const res = await tom.request
      .post(ENDPOINTS.AUTH.LOGOUT)
      .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${tom.auth.refreshToken}`])
      .expect(HttpStatus.OK);

    expectLogoutResponse(res);
    expectRefreshCookieCleared(res);

    const revokedSession = await refreshSessionsRepository.findOneByOrFail({
      jti: tom.auth.refreshPayload.jti,
    });

    expect(revokedSession.revoked_at).toEqual(alreadyRevokedAt);
    expect(revokedSession.replaced_by_jti).toBeNull();
  });

  it('should ignore missing refresh token', async () => {
    const res = await request(httpServer).post(ENDPOINTS.AUTH.LOGOUT).expect(HttpStatus.OK);

    expectLogoutResponse(res);
    expectRefreshCookieCleared(res);
  });

  it('should ignore tampered refresh token', async () => {
    const tom = await createE2eUserContext({ httpServer, userKey: 'TOM', jwtService });
    const tamperedToken = `${tom.auth.refreshToken}tampered`;

    const res = await tom.request
      .post(ENDPOINTS.AUTH.LOGOUT)
      .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${tamperedToken}`])
      .expect(HttpStatus.OK);

    expectLogoutResponse(res);
    expectRefreshCookieCleared(res);

    const refreshSession = await refreshSessionsRepository.findOneByOrFail({
      jti: tom.auth.refreshPayload.jti,
    });

    expect(refreshSession.revoked_at).toBeNull();
    expect(refreshSession.replaced_by_jti).toBeNull();
  });
});

function expectLogoutResponse(res: Response): void {
  const data = getData(res);

  expect(data).toEqual({
    status: 'ok',
  });
}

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
