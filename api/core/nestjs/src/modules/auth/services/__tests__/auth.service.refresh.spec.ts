import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../auth.service';
import { UsersRepository } from '../../../users/repositories/users.repository';
import { PasswordHasherService } from '../../../../common/security/password-hasher.service';
import { JwtRuntimeService } from '../jwt-runtime.service';
import { RefreshSessionsRepository } from '../../repositories/refresh-sessions.repository';
import { TransactionManager } from '../../../../common/infrastructure/database/transaction.manager';
import {
  MOCK_JWT_RUNTIME,
  MOCK_REFRESH_PAYLOAD,
  MOCK_REFRESH_SESSION,
  NOW,
} from './helpers/auth-service-test.fixtures';
import { UnauthorizedException } from '../../exceptions/auth.exceptions';
import { createHash } from 'crypto';

describe('AuthService.refresh', () => {
  let service: AuthService;

  let jwtService: jest.Mocked<JwtService>;
  let refreshSessionsRepository: jest.Mocked<RefreshSessionsRepository>;
  let transactionManager: jest.Mocked<TransactionManager>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: { signAsync: jest.fn(), decode: jest.fn() },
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
    transactionManager = module.get(TransactionManager);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return new access token without rotating refresh token', async () => {
    refreshSessionsRepository.findActiveSession.mockResolvedValue(MOCK_REFRESH_SESSION);

    jwtService.signAsync.mockResolvedValue('new-access-token');

    jest.spyOn(service as any, 'shouldRotateRefreshToken').mockReturnValue(false);

    const result = await service.refresh('valid-refresh-token', MOCK_REFRESH_PAYLOAD);

    expect(result).toEqual({
      accessToken: 'new-access-token',
      refreshToken: undefined,
    });

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(refreshSessionsRepository.revokeAndReplaceSession).not.toHaveBeenCalled();
  });

  it('should rotate refresh token when near expiry', async () => {
    refreshSessionsRepository.findActiveSession.mockResolvedValue(MOCK_REFRESH_SESSION);

    jest.spyOn(service as any, 'shouldRotateRefreshToken').mockReturnValue(true);

    jwtService.signAsync
      .mockResolvedValueOnce('new-access-token')
      .mockResolvedValueOnce('new-refresh-token');

    jwtService.decode.mockReturnValue({
      exp: Math.floor((NOW.getTime() + 1000 * 60 * 60) / 1000), // +1h
    });

    refreshSessionsRepository.revokeAndReplaceSession.mockResolvedValue(true);

    const result = await service.refresh('valid-refresh-token', MOCK_REFRESH_PAYLOAD);

    expect(result).toEqual({
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(transactionManager.run).toHaveBeenCalled();

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(refreshSessionsRepository.revokeAndReplaceSession).toHaveBeenCalled();

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(refreshSessionsRepository.createRefreshSession).toHaveBeenCalled();
  });

  it('should throw if session not found', async () => {
    refreshSessionsRepository.findActiveSession.mockResolvedValue(null);

    await expect(service.refresh('token', MOCK_REFRESH_PAYLOAD)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw if session user_id does not match payload.sub', async () => {
    refreshSessionsRepository.findActiveSession.mockResolvedValue({
      ...MOCK_REFRESH_SESSION,
      user_id: '999', // different user
    });

    await expect(service.refresh('valid-refresh-token', MOCK_REFRESH_PAYLOAD)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw if session has no user', async () => {
    refreshSessionsRepository.findActiveSession.mockResolvedValue({
      ...MOCK_REFRESH_SESSION,
      user: undefined,
    });

    await expect(service.refresh('valid-refresh-token', MOCK_REFRESH_PAYLOAD)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw if refresh token hash does not match', async () => {
    refreshSessionsRepository.findActiveSession.mockResolvedValue({
      ...MOCK_REFRESH_SESSION,
      refresh_token_hash: createHash('sha256').update('different-token').digest('hex'),
    });

    await expect(service.refresh('wrong-token', MOCK_REFRESH_PAYLOAD)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw if revokeAndReplaceSession fails', async () => {
    refreshSessionsRepository.findActiveSession.mockResolvedValue(MOCK_REFRESH_SESSION);

    jest.spyOn(service as any, 'shouldRotateRefreshToken').mockReturnValue(true);

    jwtService.signAsync
      .mockResolvedValueOnce('new-access-token')
      .mockResolvedValueOnce('new-refresh-token');

    jwtService.decode.mockReturnValue({
      exp: Math.floor((NOW.getTime() + 1000 * 60 * 60) / 1000), // +1h
    });

    refreshSessionsRepository.revokeAndReplaceSession.mockResolvedValue(false);

    await expect(service.refresh('valid-refresh-token', MOCK_REFRESH_PAYLOAD)).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
