import { createHash } from 'crypto';
import { USERS } from '../../../../../../tests/fixtures/users';
import { UserLoginRecord } from '../../../../users/types/user-login.record';
import { RefreshSessionEntity } from '../../../entities/refresh-session.entity';
import { UserEntity } from '../../../../users/entities/user.entity';
import { RefreshTokenPayload } from '../../../interfaces/refresh-token-payload.interface';

export const tom = USERS.TOM;
export const USER_ID = '1';

export const MOCK_LOGIN_RECORD: UserLoginRecord = {
  id: USER_ID,
  username: tom.username,
  display_name: tom.displayName,
  password_hash: 'hashed-password',
};

export const MOCK_TOKENS = {
  access: 'mock-access-token',
  refresh: 'mock-refresh-token',
};

export const MOCK_REFRESH_DECODED = {
  sub: USER_ID,
  jti: 'decoded-jti',
  exp: 3000,
};

export const MOCK_JWT_RUNTIME = {
  refreshSecret: 'test-refresh-secret',
  refreshExpiresIn: '7d',
  refreshIssuer: 'test-refresh-issuer',
  refreshAudience: 'test-refresh-audience',
};
