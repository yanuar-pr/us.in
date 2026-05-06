import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { createHash } from 'crypto';
import { AuthService } from './auth.service';
import { UsersRepository } from '../../users/repositories/users.repository';
import { PasswordHasherService } from '../../../common/security/password-hasher.service';
import { PasswordHasher } from '../../../common/security/password-hasher.interface';
import { JwtRuntimeService } from './jwt-runtime.service';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';
import { InvalidCredentialsException } from '../exceptions/auth.exceptions';
import { USERS } from '../../../../tests/fixtures/users';
import { UserLoginRecord } from '../../users/types/user-login.record';
import { RefreshSessionsRepository } from '../repositories/refresh-sessions.repository';

describe('AuthService', () => {
  let service: AuthService;

  let jwtService: jest.Mocked<JwtService>;
  let usersRepository: jest.Mocked<UsersRepository>;
  let passwordHasherService: jest.Mocked<PasswordHasherService>;
  let refreshSessionsRepository: jest.Mocked<RefreshSessionsRepository>;

  const tom = USERS.TOM;
  const USER_ID = '1';

  const MOCK_LOGIN_RECORD: UserLoginRecord = {
    id: USER_ID,
    username: tom.username,
    display_name: tom.displayName,
    password_hash: 'hashed-password',
  };

  const MOCK_TOKENS = {
    access: 'mock-access-token',
    refresh: 'mock-refresh-token',
  };

  const MOCK_REFRESH_DECODED = {
    sub: USER_ID,
    jti: 'decoded-jti',
    exp: 3000,
  };

  const MOCK_JWT_RUNTIME = {
    refreshSecret: 'test-refresh-secret',
    refreshExpiresIn: '7d',
    refreshIssuer: 'test-refresh-issuer',
    refreshAudience: 'test-refresh-audience',
  };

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
          },
        },
      ],
    }).compile();

    service = module.get(AuthService);

    jwtService = module.get(JwtService);
    usersRepository = module.get(UsersRepository);
    passwordHasherService = module.get(PasswordHasherService);
    refreshSessionsRepository = module.get(RefreshSessionsRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      usersRepository.findLoginRecordByUsername.mockResolvedValue(MOCK_LOGIN_RECORD);

      const mockHasher: Partial<jest.Mocked<PasswordHasher>> = {
        hash: jest.fn(),
        verify: jest.fn().mockResolvedValue(true),
      };

      passwordHasherService.getByHash.mockReturnValue(mockHasher as PasswordHasher);

      jwtService.signAsync
        .mockResolvedValueOnce(MOCK_TOKENS.access)
        .mockResolvedValueOnce(MOCK_TOKENS.refresh);
      jwtService.decode.mockReturnValue({
        sub: MOCK_REFRESH_DECODED.sub,
        jti: MOCK_REFRESH_DECODED.jti,
        exp: MOCK_REFRESH_DECODED.exp,
      });

      const result = await service.login(tom.username, tom.password);

      expect(result).toEqual({
        accessToken: MOCK_TOKENS.access,
        refreshToken: MOCK_TOKENS.refresh,
        user: {
          id: USER_ID,
          displayName: tom.displayName,
        },
      });

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: USER_ID,
        username: tom.username,
      });

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(jwtService.signAsync).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          sub: MOCK_REFRESH_DECODED.sub,
        }),
        {
          secret: MOCK_JWT_RUNTIME.refreshSecret,
          expiresIn: MOCK_JWT_RUNTIME.refreshExpiresIn,
          issuer: MOCK_JWT_RUNTIME.refreshIssuer,
          audience: MOCK_JWT_RUNTIME.refreshAudience,
        },
      );
      expect(jwtService.signAsync.mock.calls[1]?.[0]).toHaveProperty('jti', expect.any(String));

      const refreshPayload = jwtService.signAsync.mock.calls[1]?.[0] as { jti: string };

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(refreshSessionsRepository.createRefreshSession).toHaveBeenCalledWith({
        userId: USER_ID,
        jti: refreshPayload.jti,
        refreshTokenHash: createHash('sha256').update(MOCK_TOKENS.refresh).digest('hex'),
        expiresAt: new Date(MOCK_REFRESH_DECODED.exp * 1000),
      });
    });

    it('should throw when user not found', async () => {
      usersRepository.findLoginRecordByUsername.mockResolvedValue(null);

      await expect(service.login(tom.username, tom.password)).rejects.toThrow(
        new InvalidCredentialsException(),
      );

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(refreshSessionsRepository.createRefreshSession).not.toHaveBeenCalled();
    });

    it('should throw when password invalid', async () => {
      usersRepository.findLoginRecordByUsername.mockResolvedValue(MOCK_LOGIN_RECORD);

      const mockHasher: Partial<jest.Mocked<PasswordHasher>> = {
        verify: jest.fn().mockResolvedValue(false),
      };

      passwordHasherService.getByHash.mockReturnValue(mockHasher as PasswordHasher);

      await expect(service.login(tom.username, tom.password)).rejects.toThrow(
        new InvalidCredentialsException(),
      );

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(refreshSessionsRepository.createRefreshSession).not.toHaveBeenCalled();
    });
  });

  describe('getMe', () => {
    it('should map JwtPayload to MeResponseDto correctly', () => {
      const payload: AccessTokenPayload = {
        sub: USER_ID,
        username: 'testuser',
        iat: 1000,
        exp: 2000,
      };

      const result = service.getMe(payload);

      expect(result).toEqual({
        id: USER_ID,
        username: 'testuser',
        issuedAt: 1000,
        expiresAt: 2000,
      });
    });
  });
});
