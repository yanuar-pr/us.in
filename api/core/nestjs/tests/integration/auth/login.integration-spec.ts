import { createHash } from 'crypto';
import { AuthService } from '../../../src/modules/auth/services/auth.service';
import {
  cleanupIntegrationModule,
  createIntegrationModule,
  shutdownIntegrationModule,
} from '../../helpers/integration/integration-module';
import { JwtService } from '@nestjs/jwt';
import { USERS } from '../../fixtures/users';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
import { DataSource } from 'typeorm';
import { RefreshSessionEntity } from '../../../src/modules/auth/entities/refresh-session.entity';
import { addRefreshSessionJti } from '../../helpers/context/test-records';
import { assertAccessPayload } from '../../helpers/auth/assert-access-payload';
import { assertRefreshPayload } from '../../helpers/auth/assert-refresh-payload';
import { extractAccessPayload } from '../../helpers/auth/extract-access-payload';
import { extractRefreshPayload } from '../../helpers/auth/extract-refresh-payload';

describe('AuthService.login', () => {
  let service: AuthService;
  let jwtService: JwtService;
  let jwtRuntimeService: JwtRuntimeService;
  let dataSource: DataSource;

  const tom = USERS.TOM;
  const INVALID_PASSWORD = 'wrong-password';

  beforeAll(async () => {
    const { moduleRef } = await createIntegrationModule();

    jwtService = moduleRef.get(JwtService);
    jwtRuntimeService = moduleRef.get(JwtRuntimeService);
    dataSource = moduleRef.get(DataSource);
    service = moduleRef.get(AuthService);
  });

  afterEach(async () => {
    await cleanupIntegrationModule();
  });

  afterAll(async () => {
    await shutdownIntegrationModule();
  });

  it('should login successfully with valid seed credentials', async () => {
    const result = await service.login(tom.username, tom.password);

    expect(result.user.id).toBeDefined();
    expect(result.user.displayName).toBe(tom.displayName);

    expect(typeof result.accessToken).toBe('string');
    expect(result.accessToken).not.toBe('');

    // ---- Decode access token ----
    const accessPayload = extractAccessPayload(result.accessToken, jwtService);
    assertAccessPayload(accessPayload, result.user.id, tom.username, jwtRuntimeService);

    // ---- Decode refresh token ----
    const refreshPayload = extractRefreshPayload(result.refreshToken, jwtService);
    assertRefreshPayload(refreshPayload, result.user.id, jwtRuntimeService);

    addRefreshSessionJti(refreshPayload.jti);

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
