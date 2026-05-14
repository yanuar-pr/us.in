import { TestingModule } from '@nestjs/testing';
import { createHash } from 'crypto';
import ms from 'ms';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import { AuthService } from '../../../src/modules/auth/services/auth.service';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
import { RefreshSessionEntity } from '../../../src/modules/auth/entities/refresh-session.entity';
import { USERS } from '../../fixtures/users';
import { createTestModule, shutdownTestModule } from '../../helpers/test-module';
import { extractAccessPayload } from '../../helpers/auth/extract-access-payload';
import { extractRefreshPayload } from '../../helpers/auth/extract-refresh-payload';
import {
  deleteRefreshSessions,
  registerRefreshSession,
} from '../../helpers/auth/refresh-session-registry';
import { RefreshTokenPayload } from '../../../src/modules/auth/interfaces/refresh-token-payload.interface';

describe('AuthService.refresh', () => {
  let moduleRef: TestingModule;
  let jwtService: JwtService;
  let jwtRuntimeService: JwtRuntimeService;
  let dataSource: DataSource;
  let service: AuthService;

  const tom = USERS.TOM;

  beforeAll(async () => {
    moduleRef = await createTestModule();

    jwtService = moduleRef.get(JwtService);
    jwtRuntimeService = moduleRef.get(JwtRuntimeService);
    dataSource = moduleRef.get(DataSource);
    service = moduleRef.get(AuthService);
  });

  afterEach(async () => {
    await deleteRefreshSessions(dataSource);
  });

  afterAll(async () => {
    await shutdownTestModule(moduleRef);
  });

  describe('successful refresh', () => {
    it('should refresh access token successfully', async () => {
      const loginResult = await service.login(tom.username, tom.password);

      const loginRefreshPayload = extractRefreshPayload(loginResult.refreshToken, jwtService);

      registerRefreshSession(loginRefreshPayload.jti);

      const result = await service.refresh(loginResult.refreshToken, loginRefreshPayload);

      // ---- Decode access token ----
      expect(typeof result.accessToken).toBe('string');
      expect(result.accessToken).not.toBe('');

      const accessPayload = extractAccessPayload(result.accessToken, jwtService);

      expect(accessPayload.sub).toBe(loginResult.user.id);
      expect(accessPayload.username).toBe(tom.username);
      expect(accessPayload.iss).toBe(jwtRuntimeService.getAccessIssuer());
      expect(accessPayload.aud).toBe(jwtRuntimeService.getAccessAudience());

      // TTL validation
      const accessTtl = (accessPayload.exp as number) - (accessPayload.iat as number);

      const accessExpiresIn = jwtRuntimeService.getAccessExpiresIn();
      const expectedAccessTtl = ms(accessExpiresIn) / 1000;

      expect(accessTtl).toBe(expectedAccessTtl);

      // ---- Refresh token ----
      expect(result.refreshToken).toBeUndefined();

      // ---- Unchanged refresh session ----
      const repository = dataSource.getRepository(RefreshSessionEntity);
      const refreshSession = await repository.findOneByOrFail({
        jti: loginRefreshPayload.jti,
      });

      expect(refreshSession.revoked_at).toBeNull();
      expect(refreshSession.replaced_by_jti).toBeNull();
    });

    it('should rotate refresh token', async () => {
      const loginResult = await service.login(tom.username, tom.password);

      const loginRefreshPayload = extractRefreshPayload(loginResult.refreshToken, jwtService);

      registerRefreshSession(loginRefreshPayload.jti);

      const repository = dataSource.getRepository(RefreshSessionEntity);
      const refreshSession = await repository.findOneByOrFail({
        jti: loginRefreshPayload.jti,
      });

      // force near expiry
      const rotateBeforeMs = ms(jwtRuntimeService.getRefreshRotateBeforeExpiresIn());
      const expiresAt = new Date(Date.now() + rotateBeforeMs - ms('1m'));

      refreshSession.expires_at = expiresAt;
      await repository.save(refreshSession);

      const result = await service.refresh(loginResult.refreshToken, loginRefreshPayload);

      // ---- Access token ----
      expect(typeof result.accessToken).toBe('string');
      expect(result.accessToken).not.toBe('');

      const accessPayload = extractAccessPayload(result.accessToken, jwtService);

      expect(accessPayload.sub).toBe(loginResult.user.id);
      expect(accessPayload.username).toBe(tom.username);
      expect(accessPayload.iss).toBe(jwtRuntimeService.getAccessIssuer());
      expect(accessPayload.aud).toBe(jwtRuntimeService.getAccessAudience());

      // TTL validation (config correctness)
      const accessTtl = (accessPayload.exp as number) - (accessPayload.iat as number);

      const accessExpiresIn = jwtRuntimeService.getAccessExpiresIn();
      const expectedAccessTtl = ms(accessExpiresIn) / 1000;

      expect(accessTtl).toBe(expectedAccessTtl);

      // ---- New refresh token ----
      expect(result.refreshToken).toBeDefined();

      const refreshToken = result.refreshToken as string;
      expect(refreshToken).not.toBe(loginResult.refreshToken);

      const refreshPayload = extractRefreshPayload(refreshToken, jwtService);
      expect(refreshPayload.sub).toBe(loginResult.user.id);
      expect(typeof refreshPayload.jti).toBe('string');
      expect(refreshPayload.iss).toBe(jwtRuntimeService.getRefreshIssuer());
      expect(refreshPayload.aud).toBe(jwtRuntimeService.getRefreshAudience());
      expect(refreshPayload.iat).toBeDefined();
      expect(refreshPayload.exp).toBeDefined();

      expect(refreshPayload.jti).not.toBe(loginRefreshPayload.jti);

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

      expect(newSession.user_id).toBe(loginResult.user.id);
      expect(newSession.refresh_token_hash).toBe(
        createHash('sha256').update(refreshToken).digest('hex'),
      );
      expect(newSession.expires_at).toEqual(new Date((refreshPayload.exp as number) * 1000));
      expect(newSession.revoked_at).toBeNull();
      expect(newSession.replaced_by_jti).toBeNull();
    });
  });

  describe('authorization failures', () => {
    it('should reject invalid refresh token', async () => {
      const invalidRefreshPayload: RefreshTokenPayload = {
        sub: '999',
        jti: 'invalid-jti',
      };

      await expect(
        service.refresh('invalid.refresh.token', invalidRefreshPayload),
      ).rejects.toThrow();
    });

    it('should reject missing refresh token', async () => {
      const loginResult = await service.login(tom.username, tom.password);

      const refreshPayload = extractRefreshPayload(loginResult.refreshToken, jwtService);

      registerRefreshSession(refreshPayload.jti);

      await expect(service.refresh('', refreshPayload)).rejects.toThrow();
    });

    it('should reject tampered refresh token', async () => {
      const loginResult = await service.login(tom.username, tom.password);

      const refreshPayload = extractRefreshPayload(loginResult.refreshToken, jwtService);

      registerRefreshSession(refreshPayload.jti);

      const tamperedToken = `${loginResult.refreshToken}tampered`;

      await expect(service.refresh(tamperedToken, refreshPayload)).rejects.toThrow();
    });

    it('should reject expired refresh session', async () => {
      const loginResult = await service.login(tom.username, tom.password);

      const refreshPayload = extractRefreshPayload(loginResult.refreshToken, jwtService);

      registerRefreshSession(refreshPayload.jti);

      const repository = dataSource.getRepository(RefreshSessionEntity);
      const refreshSession = await repository.findOneByOrFail({
        jti: refreshPayload.jti,
      });

      // force expired
      refreshSession.expires_at = new Date(Date.now() - ms('1m'));
      await repository.save(refreshSession);

      await expect(service.refresh(loginResult.refreshToken, refreshPayload)).rejects.toThrow();
    });

    it('should reject reused rotated refresh token', async () => {
      const loginResult = await service.login(tom.username, tom.password);

      const loginRefreshPayload = extractRefreshPayload(loginResult.refreshToken, jwtService);

      registerRefreshSession(loginRefreshPayload.jti);

      const repository = dataSource.getRepository(RefreshSessionEntity);
      const refreshSession = await repository.findOneByOrFail({
        jti: loginRefreshPayload.jti,
      });

      // force token near expiry
      const rotateBeforeMs = ms(jwtRuntimeService.getRefreshRotateBeforeExpiresIn());
      const expiresAt = new Date(Date.now() + rotateBeforeMs - ms('1m'));

      refreshSession.expires_at = expiresAt;
      await repository.save(refreshSession);

      // first refresh -> rotate success
      const rotatedResult = await service.refresh(loginResult.refreshToken, loginRefreshPayload);

      const rotatedRefreshPayload = extractRefreshPayload(
        rotatedResult.refreshToken as string,
        jwtService,
      );

      registerRefreshSession(rotatedRefreshPayload.jti);

      // reuse old refresh token
      await expect(
        service.refresh(loginResult.refreshToken, loginRefreshPayload),
      ).rejects.toThrow();
    });
  });
});
