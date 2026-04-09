import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { AuthService } from './auth.service';
import { UsersRepository } from '../../users/users.repository';
import { UserCredentialsRepository } from '../../users/user-credentials.repository';
import { PasswordHasherService } from '../../../common/security/password-hasher.service';
import { AUTH_ERRORS } from '../auth.constants';
import { UserEntity } from '../../users/entities/user.entity';
import { UserCredentialEntity } from '../../users/entities/user-credential.entity';
import { PasswordHasher } from '../../../common/security/password-hasher.interface';
import { JwtRuntimeService } from './jwt-runtime.service';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

describe('AuthService', () => {
  let service: AuthService;

  let jwtService: jest.Mocked<JwtService>;
  let usersRepository: jest.Mocked<UsersRepository>;
  let credentialsRepository: jest.Mocked<UserCredentialsRepository>;
  let passwordHasherService: jest.Mocked<PasswordHasherService>;
  let jwtRuntime: jest.Mocked<JwtRuntimeService>;

  const VALID_USERNAME = 'tom';
  const VALID_PASSWORD = 'tom';

  const MOCK_USER: Partial<UserEntity> = {
    id: 1,
    username: 'tom',
    display_name: 'Tom',
  };

  const MOCK_CREDENTIAL: Partial<UserCredentialEntity> = {
    user_id: 1,
    password_hash: 'hashed-password',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: { signAsync: jest.fn() },
        },
        {
          provide: UsersRepository,
          useValue: { findOneByUsername: jest.fn() },
        },
        {
          provide: UserCredentialsRepository,
          useValue: { findOneByUserId: jest.fn() },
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
            getExpiresIn: jest.fn().mockReturnValue('15m'),
            getSecret: jest.fn().mockReturnValue('test-secret'),
          },
        },
      ],
    }).compile();

    service = module.get(AuthService);

    jwtService = module.get(JwtService);
    usersRepository = module.get(UsersRepository);
    credentialsRepository = module.get(UserCredentialsRepository);
    passwordHasherService = module.get(PasswordHasherService);
    jwtRuntime = module.get(JwtRuntimeService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      const getExpiresInSpy = jest.spyOn(jwtRuntime, 'getExpiresIn');
      const getSecretSpy = jest.spyOn(jwtRuntime, 'getSecret');

      usersRepository.findOneByUsername.mockResolvedValue(MOCK_USER as UserEntity);

      credentialsRepository.findOneByUserId.mockResolvedValue(
        MOCK_CREDENTIAL as UserCredentialEntity,
      );

      const mockHasher: Partial<jest.Mocked<PasswordHasher>> = {
        hash: jest.fn(),
        verify: jest.fn().mockResolvedValue(true),
      };

      passwordHasherService.getByHash.mockReturnValue(mockHasher as PasswordHasher);

      jwtService.signAsync.mockResolvedValue('mock-token');

      const result = await service.login(VALID_USERNAME, VALID_PASSWORD);

      expect(result).toEqual({
        token: 'mock-token',
        user: {
          id: 1,
          displayName: 'Tom',
        },
      });

      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(jwtService.signAsync).toHaveBeenCalledWith(
        {
          sub: 1,
          username: 'tom',
        },
        expect.objectContaining({
          expiresIn: '15m',
          secret: 'test-secret',
        }),
      );

      expect(getExpiresInSpy).toHaveBeenCalled();
      expect(getSecretSpy).toHaveBeenCalled();
    });

    it('should throw when user not found', async () => {
      usersRepository.findOneByUsername.mockResolvedValue(null);

      await expect(service.login(VALID_USERNAME, VALID_PASSWORD)).rejects.toThrow(
        new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS),
      );
    });

    it('should throw when credential not found', async () => {
      usersRepository.findOneByUsername.mockResolvedValue(MOCK_USER as UserEntity);

      credentialsRepository.findOneByUserId.mockResolvedValue(null);

      await expect(service.login(VALID_USERNAME, VALID_PASSWORD)).rejects.toThrow(
        new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS),
      );
    });

    it('should throw when password invalid', async () => {
      usersRepository.findOneByUsername.mockResolvedValue(MOCK_USER as UserEntity);

      credentialsRepository.findOneByUserId.mockResolvedValue(
        MOCK_CREDENTIAL as UserCredentialEntity,
      );

      const mockHasher: Partial<jest.Mocked<PasswordHasher>> = {
        verify: jest.fn().mockResolvedValue(false),
      };

      passwordHasherService.getByHash.mockReturnValue(mockHasher as PasswordHasher);

      await expect(service.login(VALID_USERNAME, VALID_PASSWORD)).rejects.toThrow(
        new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS),
      );
    });
  });

  describe('getMe', () => {
    it('should map JwtPayload to MeResponse correctly', () => {
      const payload: JwtPayload = {
        sub: 1,
        username: 'testuser',
        iat: 1000,
        exp: 2000,
      };

      const result = service.getMe(payload);

      expect(result).toEqual({
        id: 1,
        username: 'testuser',
        issuedAt: 1000,
        expiresAt: 2000,
      });
    });
  });
});
