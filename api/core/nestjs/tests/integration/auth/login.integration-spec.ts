import { TestingModule } from '@nestjs/testing';
import { createHash } from 'crypto';
import { AuthService } from '../../../src/modules/auth/services/auth.service';
import { createTestModule, shutdownTestModule } from '../../helpers/test-module';
import { JwtService } from '@nestjs/jwt';
import { USERS } from '../../fixtures/users';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
import ms from 'ms';
import { AccessTokenPayload } from '../../../src/modules/auth/interfaces/access-token-payload.interface';
import { RefreshTokenPayload } from '../../../src/modules/auth/interfaces/refresh-token-payload.interface';
import { DataSource } from 'typeorm';
import { RefreshSessionEntity } from '../../../src/modules/auth/entities/refresh-session.entity';

describe('AuthService Integration (MVP - Seed Based)', () => {
  let service: AuthService;
  let moduleRef: TestingModule;
  let jwtService: JwtService;
  let jwtRuntimeService: JwtRuntimeService;
  let dataSource: DataSource;
  let createdRefreshSessionJtis: string[] = [];

  const tom = USERS.TOM;
  const INVALID_PASSWORD = 'wrong-password';

  beforeAll(async () => {
    moduleRef = await createTestModule();
    jwtService = moduleRef.get(JwtService);
    jwtRuntimeService = moduleRef.get(JwtRuntimeService);
    dataSource = moduleRef.get(DataSource);
    service = moduleRef.get(AuthService);
  });

  afterEach(async () => {
    const refreshSessionRepository = dataSource.getRepository(RefreshSessionEntity);

    for (const jti of createdRefreshSessionJtis) {
      await refreshSessionRepository.delete({ jti });
    }

    createdRefreshSessionJtis = [];
  });

  afterAll(async () => {
    await shutdownTestModule(moduleRef);
  });

  it('should login successfully with valid seed credentials', async () => {
    const result = await service.login(tom.username, tom.password);

    expect(result.user.id).toBeDefined();
    expect(result.user.displayName).toBe(tom.displayName);
    expect(result.accessToken).toBeDefined();

    // ---- Decode access token ----
    const decodedAccess = jwtService.decode<unknown>(result.accessToken);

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
    expect(accessClaims.sub).toBe(result.user.id);
    expect(accessClaims.username).toBe(tom.username);
    expect(accessPayload.iat).toBeDefined();
    expect(accessPayload.exp).toBeDefined();

    // TTL validation (config correctness)
    const accessTtl = (accessPayload.exp as number) - (accessPayload.iat as number);

    const accessExpiresIn = jwtRuntimeService.getAccessExpiresIn();
    const expectedAccessTtl = ms(accessExpiresIn) / 1000;

    expect(accessTtl).toBe(expectedAccessTtl);

    // ---- Decode refresh token ----
    const decodedRefresh = jwtService.decode<unknown>(result.refreshToken);

    expect(decodedRefresh).not.toBeNull();
    expect(typeof decodedRefresh).toBe('object');
    expect(decodedRefresh).toHaveProperty('sub');
    expect(decodedRefresh).toHaveProperty('jti');
    expect(decodedRefresh).toHaveProperty('iat');
    expect(decodedRefresh).toHaveProperty('exp');
    expect(decodedRefresh).toHaveProperty('iss');
    expect(decodedRefresh).toHaveProperty('aud');

    const refreshPayload = decodedRefresh as RefreshTokenPayload;
    expect(refreshPayload.sub).toBe(result.user.id);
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

    // ---- Stored refresh session ----
    const refreshSessionRepository = dataSource.getRepository(RefreshSessionEntity);
    const refreshSession = await refreshSessionRepository.findOneByOrFail({
      jti: refreshPayload.jti,
    });

    expect(refreshSession.user_id).toBe(result.user.id);
    expect(refreshSession.refresh_token_hash).toBe(
      createHash('sha256').update(result.refreshToken).digest('hex'),
    );
    expect(refreshSession.expires_at).toEqual(new Date((refreshPayload.exp as number) * 1000));
    expect(refreshSession.revoked_at).toBeNull();
    expect(refreshSession.replaced_by_jti).toBeNull();
  });

  it('should throw when password is wrong', async () => {
    await expect(service.login(tom.username, INVALID_PASSWORD)).rejects.toThrow();
  });
});
