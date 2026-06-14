import { JwtService } from '@nestjs/jwt';
import { DataSource, Repository } from 'typeorm';
import { RefreshSessionEntity } from '../../../src/modules/auth/entities/refresh-session.entity';
import { RefreshSessionsRepository } from '../../../src/modules/auth/repositories/refresh-sessions.repository';
import { AuthService } from '../../../src/modules/auth/services/auth.service';
import { LogoutAllUseCase } from '../../../src/modules/auth/use-cases/logout-all.use-case';
import {
  cleanupIntegrationModule,
  createIntegrationModule,
  shutdownIntegrationModule,
} from '../../helpers/integration/integration-module';
import { createIntegrationUserContext } from '../../helpers/integration/create-integration-user-context';

describe('LogoutAllUseCase', () => {
  let service: AuthService;
  let useCase: LogoutAllUseCase;
  let jwtService: JwtService;
  let refreshSessionsRepository: Repository<RefreshSessionEntity>;
  let refreshSessionsRepo: RefreshSessionsRepository;

  beforeAll(async () => {
    const { moduleRef } = await createIntegrationModule();

    service = moduleRef.get(AuthService);
    useCase = moduleRef.get(LogoutAllUseCase);
    jwtService = moduleRef.get(JwtService);
    refreshSessionsRepository = moduleRef.get(DataSource).getRepository(RefreshSessionEntity);
    refreshSessionsRepo = moduleRef.get(RefreshSessionsRepository);
  });

  afterEach(async () => {
    await cleanupIntegrationModule();
  });

  afterAll(async () => {
    await shutdownIntegrationModule();
  });

  it('should revoke all refresh sessions for a user', async () => {
    const tom = await createIntegrationUserContext({
      service,
      userKey: 'TOM',
      jwtService,
    });
    const tomSecondSession = await createIntegrationUserContext({
      service,
      userKey: 'TOM',
      jwtService,
    });
    const jerry = await createIntegrationUserContext({
      service,
      userKey: 'JERRY',
      jwtService,
    });

    await expect(useCase.execute(tom.user.id)).resolves.toBeUndefined();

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

  it('should ignore users without active sessions', async () => {
    await expect(useCase.execute('999999')).resolves.toBeUndefined();
  });

  it('should return revoked session count from repository', async () => {
    const tom = await createIntegrationUserContext({
      service,
      userKey: 'TOM',
      jwtService,
    });
    await createIntegrationUserContext({
      service,
      userKey: 'TOM',
      jwtService,
    });

    const revokedCount = await refreshSessionsRepo.revokeAllByUserId(tom.user.id, new Date());

    expect(revokedCount).toBe(2);
  });
});
