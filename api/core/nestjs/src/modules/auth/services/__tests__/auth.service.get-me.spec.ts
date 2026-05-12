import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../auth.service';
import { UsersRepository } from '../../../users/repositories/users.repository';
import { RefreshSessionsRepository } from '../../repositories/refresh-sessions.repository';
import { TransactionManager } from '../../../../common/infrastructure/database/transaction.manager';
import { PasswordHasherService } from '../../../../common/security/password-hasher.service';
import { JwtRuntimeService } from '../jwt-runtime.service';
import { AccessTokenPayload } from '../../interfaces/access-token-payload.interface';
import { USER_ID } from './helpers/auth-service-test.fixtures';

describe('AuthService.getMe', () => {
  let service: AuthService;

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
            getAccessExpiresIn: jest.fn(),
            getAccessSecret: jest.fn(),
            getRefreshExpiresIn: jest.fn(),
            getRefreshSecret: jest.fn(),
            getRefreshIssuer: jest.fn(),
            getRefreshAudience: jest.fn(),
          },
        },
        {
          provide: RefreshSessionsRepository,
          useValue: {
            createRefreshSession: jest.fn(),
          },
        },
        {
          provide: TransactionManager,
          useValue: {
            run: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should map JwtPayload to MeResponseDto correctly', () => {
    const payload: AccessTokenPayload = {
      sub: USER_ID,
      username: 'test-user',
      iat: 1000,
      exp: 2000,
      iss: 'test-issuer',
      aud: 'test-audience',
    };

    const result = service.getMe(payload);

    expect(result).toEqual({
      id: USER_ID,
      username: 'test-user',
      issuedAt: 1000,
      expiresAt: 2000,
    });
  });
});
