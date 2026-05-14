import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import ms from 'ms';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { JwtService } from '@nestjs/jwt';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
import { createTestModule } from '../../helpers/test-module';
import { DataSource } from 'typeorm';
import { ENDPOINTS } from '../../constants/endpoints';
import { AUTH_CONFIG } from '../../../src/modules/auth/constants/auth-config.constants';
import { getData, getError } from '../../helpers/http/assert-response';
import { createUserContext, deleteUserContext } from '../../helpers/context/test-context';
import { extractAccessPayload } from '../../helpers/auth/extract-access-payload';
import { RefreshSessionEntity } from '../../../src/modules/auth/entities/refresh-session.entity';
import { extractRefreshPayload } from '../../helpers/auth/extract-refresh-payload';
import { extractRefreshToken } from '../../helpers/auth/extract-refresh-token';
import {
  deleteRefreshSessions,
  registerRefreshSession,
} from '../../helpers/auth/refresh-session-registry';
import { APP_ERROR_CODES } from '../../../src/common/errors/app-error-codes';
import { extractAccessToken } from '../../helpers/auth/extract-access-token';
import { createHash } from 'crypto';

describe('Auth Refresh', () => {
  let app: INestApplication;
  let httpServer: Server;
  let jwtService: JwtService;
  let jwtRuntimeService: JwtRuntimeService;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleRef = await createTestModule();
    app = await createTestApp(moduleRef);
    httpServer = app.getHttpServer() as Server;

    jwtService = moduleRef.get(JwtService);
    jwtRuntimeService = moduleRef.get(JwtRuntimeService);
    dataSource = moduleRef.get(DataSource);
  });

  afterEach(async () => {
    await deleteRefreshSessions(dataSource);
  });

  afterAll(async () => {
    await shutdownTestApp(app);
  });

  describe('successful refresh', () => {
    it('should refresh access token successfully', async () => {
      const tom = await createUserContext(httpServer, 'TOM');

      try {
        const res = await tom.auth
          .post(ENDPOINTS.AUTH.REFRESH)
          .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${tom.auth.refreshToken}`])
          .expect(HttpStatus.OK);

        // access token
        const accessToken = extractAccessToken(res);

        // ---- Decode access token ----
        const accessPayload = extractAccessPayload(accessToken, jwtService);
        expect(accessPayload.sub).toBe(tom.user.id);
        expect(accessPayload.username).toBe(tom.user.username);
        expect(accessPayload.iss).toBe(jwtRuntimeService.getAccessIssuer());
        expect(accessPayload.aud).toBe(jwtRuntimeService.getAccessAudience());

        // TTL validation (config correctness)
        const accessTtl = (accessPayload.exp as number) - (accessPayload.iat as number);

        const accessExpiresIn = jwtRuntimeService.getAccessExpiresIn();
        const expectedAccessTtl = ms(accessExpiresIn) / 1000;

        expect(accessTtl).toBe(expectedAccessTtl);

        // refresh token
        const data = getData(res);
        expect(data).not.toHaveProperty(`${AUTH_CONFIG.COOKIE_NAME}`);
        expect(res.headers['set-cookie']).toBeUndefined();

        // ---- Unchanged refresh session ----
        const loginRefreshPayload = extractRefreshPayload(tom.auth.refreshToken, jwtService);
        const repository = dataSource.getRepository(RefreshSessionEntity);
        const refreshSession = await repository.findOneByOrFail({
          jti: loginRefreshPayload.jti,
        });

        expect(refreshSession.revoked_at).toBeNull();
        expect(refreshSession.replaced_by_jti).toBeNull();
      } finally {
        await deleteUserContext(tom, dataSource, jwtService);
      }
    });

    it('should rotate refresh token', async () => {
      const tom = await createUserContext(httpServer, 'TOM');

      try {
        const loginRefreshPayload = extractRefreshPayload(tom.auth.refreshToken, jwtService);

        const repository = dataSource.getRepository(RefreshSessionEntity);
        const refreshSession = await repository.findOneByOrFail({
          jti: loginRefreshPayload.jti,
        });

        // force token near expiry
        const rotateBeforeMs = ms(jwtRuntimeService.getRefreshRotateBeforeExpiresIn());
        const expiresAt = new Date(Date.now() + rotateBeforeMs - ms('1m'));

        refreshSession.expires_at = expiresAt;
        await repository.save(refreshSession);

        const res = await tom.auth
          .post(ENDPOINTS.AUTH.REFRESH)
          .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${tom.auth.refreshToken}`])
          .expect(HttpStatus.OK);

        // access token
        const accessToken = extractAccessToken(res);

        // ---- Decode access token ----
        const accessPayload = extractAccessPayload(accessToken, jwtService);
        expect(accessPayload.sub).toBe(tom.user.id);
        expect(accessPayload.username).toBe(tom.user.username);
        expect(accessPayload.iss).toBe(jwtRuntimeService.getAccessIssuer());
        expect(accessPayload.aud).toBe(jwtRuntimeService.getAccessAudience());

        // TTL validation (config correctness)
        const accessTtl = (accessPayload.exp as number) - (accessPayload.iat as number);

        const accessExpiresIn = jwtRuntimeService.getAccessExpiresIn();
        const expectedAccessTtl = ms(accessExpiresIn) / 1000;

        expect(accessTtl).toBe(expectedAccessTtl);

        // ---- Decode refresh token ----
        const refreshToken = extractRefreshToken(res);
        expect(refreshToken).not.toBe(tom.auth.refreshToken);

        const refreshPayload = extractRefreshPayload(refreshToken, jwtService);
        expect(refreshPayload.sub).toBe(tom.user.id);
        expect(refreshPayload.iss).toBe(jwtRuntimeService.getRefreshIssuer());
        expect(refreshPayload.aud).toBe(jwtRuntimeService.getRefreshAudience());

        registerRefreshSession(refreshPayload.jti);

        // TTL validation (config correctness)
        const refreshTtl = (refreshPayload.exp as number) - (refreshPayload.iat as number);

        const refreshExpiresIn = jwtRuntimeService.getRefreshExpiresIn();
        const expectedRefreshTtl = ms(refreshExpiresIn) / 1000;

        expect(refreshTtl).toBe(expectedRefreshTtl);

        // validate refresh sessions after refresh rotation
        const oldSession = await repository.findOneByOrFail({
          jti: loginRefreshPayload.jti,
        });

        expect(oldSession.revoked_at).not.toBeNull();
        expect(oldSession.replaced_by_jti).toBe(refreshPayload.jti);

        const newSession = await repository.findOneByOrFail({
          jti: refreshPayload.jti,
        });

        expect(newSession.user_id).toBe(tom.user.id);
        expect(newSession.refresh_token_hash).toBe(
          createHash('sha256').update(refreshToken).digest('hex'),
        );
        expect(newSession.expires_at).toEqual(new Date((refreshPayload.exp as number) * 1000));
        expect(newSession.revoked_at).toBeNull();
        expect(newSession.replaced_by_jti).toBeNull();
      } finally {
        await deleteUserContext(tom, dataSource, jwtService);
      }
    });
  });

  describe('authorization failures', () => {
    it('should reject invalid refresh token', async () => {
      const res = await request(httpServer)
        .post(ENDPOINTS.AUTH.REFRESH)
        .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=invalid.refresh.token`])
        .expect(HttpStatus.UNAUTHORIZED);

      const err = getError(res);
      expect(err.code).toBe(APP_ERROR_CODES.UNAUTHORIZED);
    });

    it('should reject missing refresh token', async () => {
      const res = await request(httpServer)
        .post(ENDPOINTS.AUTH.REFRESH)
        .expect(HttpStatus.UNAUTHORIZED);

      const err = getError(res);
      expect(err.code).toBe(APP_ERROR_CODES.UNAUTHORIZED);
    });

    it('should reject tampered refresh token', async () => {
      const tom = await createUserContext(httpServer, 'TOM');

      try {
        const tamperedToken = `${tom.auth.refreshToken}tampered`;

        const res = await tom.auth
          .post(ENDPOINTS.AUTH.REFRESH)
          .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${tamperedToken}`])
          .expect(HttpStatus.UNAUTHORIZED);

        const err = getError(res);
        expect(err.code).toBe(APP_ERROR_CODES.UNAUTHORIZED);
      } finally {
        await deleteUserContext(tom, dataSource, jwtService);
      }
    });

    it('should reject expired refresh session', async () => {
      const tom = await createUserContext(httpServer, 'TOM');

      try {
        const refreshPayload = extractRefreshPayload(tom.auth.refreshToken, jwtService);

        const repository = dataSource.getRepository(RefreshSessionEntity);
        const refreshSession = await repository.findOneByOrFail({
          jti: refreshPayload.jti,
        });

        // force expired
        refreshSession.expires_at = new Date(Date.now() - ms('1m'));
        await repository.save(refreshSession);

        const res = await tom.auth
          .post(ENDPOINTS.AUTH.REFRESH)
          .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${tom.auth.refreshToken}`])
          .expect(HttpStatus.UNAUTHORIZED);

        const err = getError(res);

        expect(err.code).toBe(APP_ERROR_CODES.UNAUTHORIZED);
      } finally {
        await deleteUserContext(tom, dataSource, jwtService);
      }
    });

    it('should reject reused rotated refresh token', async () => {
      const tom = await createUserContext(httpServer, 'TOM');

      try {
        const loginRefreshPayload = extractRefreshPayload(tom.auth.refreshToken, jwtService);

        const repository = dataSource.getRepository(RefreshSessionEntity);
        const refreshSession = await repository.findOneByOrFail({
          jti: loginRefreshPayload.jti,
        });

        // force token near expiry
        const rotateBeforeMs = ms(jwtRuntimeService.getRefreshRotateBeforeExpiresIn());
        const expiresAt = new Date(Date.now() + rotateBeforeMs - ms('1m'));

        refreshSession.expires_at = expiresAt;
        await repository.save(refreshSession);

        // first refresh -> rotates token
        const refreshRes = await tom.auth
          .post(ENDPOINTS.AUTH.REFRESH)
          .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${tom.auth.refreshToken}`])
          .expect(HttpStatus.OK);

        const rotatedRefreshToken = extractRefreshToken(refreshRes);
        const rotatedPayload = extractRefreshPayload(rotatedRefreshToken, jwtService);

        registerRefreshSession(rotatedPayload.jti);

        // reuse old refresh token
        const reusedRes = await tom.auth
          .post(ENDPOINTS.AUTH.REFRESH)
          .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${tom.auth.refreshToken}`])
          .expect(HttpStatus.UNAUTHORIZED);

        const err = getError(reusedRes);

        expect(err.code).toBe(APP_ERROR_CODES.UNAUTHORIZED);
      } finally {
        await deleteUserContext(tom, dataSource, jwtService);
      }
    });
  });
});
