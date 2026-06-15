import { JwtService } from '@nestjs/jwt';
import { DataSource, Repository } from 'typeorm';
import { AuthService } from '../../../src/modules/auth/services/auth.service';
import { RefreshSessionEntity } from '../../../src/modules/auth/entities/refresh-session.entity';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
import {
  cleanupIntegrationModule,
  createIntegrationModule,
  shutdownIntegrationModule,
} from '../../helpers/integration/integration-module';
import { createIntegrationUserContext } from '../../helpers/integration/create-integration-user-context';

describe('AuthService.logout', () => {
  let service: AuthService;
  let jwtService: JwtService;
  let jwtRuntimeService: JwtRuntimeService;
  let refreshSessionsRepository: Repository<RefreshSessionEntity>;

  beforeAll(async () => {
    const { moduleRef } = await createIntegrationModule();

    service = moduleRef.get(AuthService);
    jwtService = moduleRef.get(JwtService);
    jwtRuntimeService = moduleRef.get(JwtRuntimeService);
    refreshSessionsRepository = moduleRef.get(DataSource).getRepository(RefreshSessionEntity);
  });

  afterEach(async () => {
    await cleanupIntegrationModule();
  });

  afterAll(async () => {
    await shutdownIntegrationModule();
  });

  it('should logout successfully with valid refresh token', async () => {
    const tom = await createIntegrationUserContext({
      service,
      userKey: 'TOM',
      jwtService,
    });

    await expect(service.logout(tom.auth.refreshToken)).resolves.toBeUndefined();

    const refreshSession = await refreshSessionsRepository.findOneByOrFail({
      jti: tom.auth.refreshPayload.jti,
    });

    expect(refreshSession.revoked_at).not.toBeNull();
    expect(refreshSession.replaced_by_jti).toBeNull();
  });

  it('should logout expired refresh token when session can be identified', async () => {
    const tom = await createIntegrationUserContext({
      service,
      userKey: 'TOM',
      jwtService,
    });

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

    await expect(service.logout(expiredRefreshToken)).resolves.toBeUndefined();

    const refreshSession = await refreshSessionsRepository.findOneByOrFail({
      jti: tom.auth.refreshPayload.jti,
    });

    expect(refreshSession.revoked_at).not.toBeNull();
    expect(refreshSession.replaced_by_jti).toBeNull();
  });

  it('should ignore already revoked session', async () => {
    const tom = await createIntegrationUserContext({
      service,
      userKey: 'TOM',
      jwtService,
    });
    const alreadyRevokedAt = new Date('2026-01-01T00:00:00.000Z');
    const refreshSession = await refreshSessionsRepository.findOneByOrFail({
      jti: tom.auth.refreshPayload.jti,
    });

    refreshSession.revoked_at = alreadyRevokedAt;
    await refreshSessionsRepository.save(refreshSession);

    await expect(service.logout(tom.auth.refreshToken)).resolves.toBeUndefined();

    const revokedSession = await refreshSessionsRepository.findOneByOrFail({
      jti: tom.auth.refreshPayload.jti,
    });

    expect(revokedSession.revoked_at).toEqual(alreadyRevokedAt);
    expect(revokedSession.replaced_by_jti).toBeNull();
  });

  it('should ignore missing refresh token', async () => {
    await expect(service.logout(null)).resolves.toBeUndefined();
  });

  it('should ignore tampered refresh token', async () => {
    const tom = await createIntegrationUserContext({
      service,
      userKey: 'TOM',
      jwtService,
    });
    const tamperedToken = `${tom.auth.refreshToken}tampered`;

    await expect(service.logout(tamperedToken)).resolves.toBeUndefined();

    const refreshSession = await refreshSessionsRepository.findOneByOrFail({
      jti: tom.auth.refreshPayload.jti,
    });

    expect(refreshSession.revoked_at).toBeNull();
    expect(refreshSession.replaced_by_jti).toBeNull();
  });
});
