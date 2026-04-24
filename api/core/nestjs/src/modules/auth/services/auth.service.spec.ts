import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';

import { AuthService } from './auth.service';
import { UsersRepository } from '../../users/repositories/users.repository';
// import { UserCredentialsRepository } from '../../users/repositories/user-credentials.repository';
import { PasswordHasherService } from '../../../common/security/password-hasher.service';
// import { UserEntity } from '../../users/entities/user.entity';
// import { UserCredentialEntity } from '../../users/entities/user-credential.entity';
import { PasswordHasher } from '../../../common/security/password-hasher.interface';
import { JwtRuntimeService } from './jwt-runtime.service';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';
import { InvalidCredentialsException } from '../exceptions/auth.exceptions';
import { USERS } from '../../../../tests/fixtures/users';
import { UserLoginRecord } from '../../users/types/user-login.record';

describe('AuthService', () => {
  let service: AuthService;

  let jwtService: jest.Mocked<JwtService>;
  let usersRepository: jest.Mocked<UsersRepository>;
  // let credentialsRepository: jest.Mocked<UserCredentialsRepository>;
  let passwordHasherService: jest.Mocked<PasswordHasherService>;

  const tom = USERS.TOM;
  const USER_ID = '1';

  // const MOCK_USER: Partial<UserEntity> = {
  //   id: USER_ID,
  //   username: tom.username,
  //   display_name: tom.displayName,
  // };

  // const MOCK_CREDENTIAL: Partial<UserCredentialEntity> = {
  //   user_id: USER_ID,
  //   password_hash: 'hashed-password',
  // };

  const MOCK_LOGIN_RECORD: UserLoginRecord = {
    id: USER_ID,
    username: tom.username,
    display_name: tom.displayName,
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
        // {
        //   provide: UsersRepository,
        //   useValue: { findOneByUsername: jest.fn() },
        // },
        // {
        //   provide: UserCredentialsRepository,
        //   useValue: { findOneByUserId: jest.fn() },
        // },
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
          },
        },
      ],
    }).compile();

    service = module.get(AuthService);

    jwtService = module.get(JwtService);
    usersRepository = module.get(UsersRepository);
    // credentialsRepository = module.get(UserCredentialsRepository);
    passwordHasherService = module.get(PasswordHasherService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      // usersRepository.findOneByUsername.mockResolvedValue(MOCK_USER as UserEntity);

      // credentialsRepository.findOneByUserId.mockResolvedValue(
      //   MOCK_CREDENTIAL as UserCredentialEntity,
      // );
      usersRepository.findLoginRecordByUsername.mockResolvedValue(MOCK_LOGIN_RECORD);

      const mockHasher: Partial<jest.Mocked<PasswordHasher>> = {
        hash: jest.fn(),
        verify: jest.fn().mockResolvedValue(true),
      };

      passwordHasherService.getByHash.mockReturnValue(mockHasher as PasswordHasher);

      jwtService.signAsync.mockResolvedValue('mock-token');

      const result = await service.login(tom.username, tom.password);

      expect(result).toEqual({
        accessToken: 'mock-token',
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
    });

    it('should throw when user not found', async () => {
      // usersRepository.findOneByUsername.mockResolvedValue(null);
      usersRepository.findLoginRecordByUsername.mockResolvedValue(null);

      await expect(service.login(tom.username, tom.password)).rejects.toThrow(
        new InvalidCredentialsException(),
      );
    });

    // it('should throw when credential not found', async () => {
    //   usersRepository.findOneByUsername.mockResolvedValue(MOCK_USER as UserEntity);

    //   credentialsRepository.findOneByUserId.mockResolvedValue(null);

    //   await expect(service.login(tom.username, tom.password)).rejects.toThrow(
    //     new InvalidCredentialsException(),
    //   );
    // });

    it('should throw when password invalid', async () => {
      // usersRepository.findOneByUsername.mockResolvedValue(MOCK_USER as UserEntity);

      // credentialsRepository.findOneByUserId.mockResolvedValue(
      //   MOCK_CREDENTIAL as UserCredentialEntity,
      // );
      usersRepository.findLoginRecordByUsername.mockResolvedValue(MOCK_LOGIN_RECORD);

      const mockHasher: Partial<jest.Mocked<PasswordHasher>> = {
        verify: jest.fn().mockResolvedValue(false),
      };

      passwordHasherService.getByHash.mockReturnValue(mockHasher as PasswordHasher);

      await expect(service.login(tom.username, tom.password)).rejects.toThrow(
        new InvalidCredentialsException(),
      );
    });
  });

  describe('getMe', () => {
    it('should map JwtPayload to MeResponseDto correctly', () => {
      const payload: AccessTokenPayload = {
        sub: '1',
        username: 'testuser',
        iat: 1000,
        exp: 2000,
      };

      const result = service.getMe(payload);

      expect(result).toEqual({
        id: '1',
        username: 'testuser',
        issuedAt: 1000,
        expiresAt: 2000,
      });
    });
  });
});
