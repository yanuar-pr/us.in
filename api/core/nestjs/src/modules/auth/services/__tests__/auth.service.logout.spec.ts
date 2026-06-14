import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../auth.service';
import { UsersRepository } from '../../../users/repositories/users.repository';
import { PasswordHasherService } from '../../../../common/security/password-hasher.service';
import { JwtRuntimeService } from '../jwt-runtime.service';
import { RefreshSessionsRepository } from '../../repositories/refresh-sessions.repository';
import { TransactionManager } from '../../../../common/infrastructure/database/transaction.manager';
import { MOCK_JWT_RUNTIME, MOCK_REFRESH_PAYLOAD, NOW } from './helpers/auth-service-test.fixtures';

describe('AuthService.logout', () => {
  let service: AuthService;

  let jwtService: jest.Mocked<JwtService>;
  let refreshSessionsRepository: jest.Mocked<RefreshSessionsRepository>;

  beforeEach(async () => {
    jest.useFakeTimers().setSystemTime(NOW);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn(),
            decode: jest.fn(),
            verifyAsync: jest.fn(),
          },
        },
        {
          provide: UsersRepository,
          useValue: {
            findLoginRecordByUsername: jest.fn(),
          },
        },
        {
          provide: PasswordHasherService,
          useValue: {
            getByHash: jest.fn(),
            getDefault: jest.fn(),
          },
        },
        {
          provide: JwtRuntimeService,
          useValue: {
            getAccessExpiresIn: jest.fn().mockReturnValue('15m'),
            getAccessSecret: jest.fn().mockReturnValue('test-secret'),
            getRefreshExpiresIn: jest.fn().mockReturnValue(MOCK_JWT_RUNTIME.refreshExpiresIn),
            getRefreshSecret: jest.fn().mockReturnValue(MOCK_JWT_RUNTIME.refreshSecret),
            getRefreshIssuer: jest.fn().mockReturnValue(MOCK_JWT_RUNTIME.refreshIssuer),
            getRefreshAudience: jest.fn().mockReturnValue(MOCK_JWT_RUNTIME.refreshAudience),
          },
        },
        {
          provide: RefreshSessionsRepository,
          useValue: {
            createRefreshSession: jest.fn(),
            findActiveSession: jest.fn(),
            revokeAndReplaceSession: jest.fn(),
            revokeSession: jest.fn(),
          },
        },
        {
          provide: TransactionManager,
          useValue: {
            run: jest
              .fn()
              .mockImplementation(<T>(callback: () => Promise<T>): Promise<T> => callback()),
          },
        },
      ],
    }).compile();

    service = module.get(AuthService);

    jwtService = module.get(JwtService);
    refreshSessionsRepository = module.get(RefreshSessionsRepository);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('should revoke refresh session when token can be verified', async () => {
    jwtService.verifyAsync.mockResolvedValue(MOCK_REFRESH_PAYLOAD);

    await service.logout('valid-refresh-token');

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(jwtService.verifyAsync).toHaveBeenCalledWith('valid-refresh-token', {
      secret: MOCK_JWT_RUNTIME.refreshSecret,
      issuer: MOCK_JWT_RUNTIME.refreshIssuer,
      audience: MOCK_JWT_RUNTIME.refreshAudience,
      ignoreExpiration: true,
    });

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(refreshSessionsRepository.revokeSession).toHaveBeenCalledWith(
      MOCK_REFRESH_PAYLOAD.jti,
      NOW,
    );
  });

  it('should do nothing when refresh token is missing', async () => {
    await service.logout(null);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(jwtService.verifyAsync).not.toHaveBeenCalled();

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(refreshSessionsRepository.revokeSession).not.toHaveBeenCalled();
  });

  it('should do nothing when refresh token cannot be verified', async () => {
    jwtService.verifyAsync.mockRejectedValue(new Error('invalid token'));

    await expect(service.logout('invalid-refresh-token')).resolves.toBeUndefined();

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(refreshSessionsRepository.revokeSession).not.toHaveBeenCalled();
  });

  it('should do nothing when verified payload cannot identify session', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      sub: MOCK_REFRESH_PAYLOAD.sub,
    });

    await service.logout('refresh-token-without-jti');

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(refreshSessionsRepository.revokeSession).not.toHaveBeenCalled();
  });
});
