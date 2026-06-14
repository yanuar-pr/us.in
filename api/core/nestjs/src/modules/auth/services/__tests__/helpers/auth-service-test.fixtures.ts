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
  accessSecret: 'test-secret',
  accessExpiresIn: '15m',
  refreshSecret: 'test-refresh-secret',
  refreshExpiresIn: '7d',
  refreshIssuer: 'test-refresh-issuer',
  refreshAudience: 'test-refresh-audience',
};

export function createJwtRuntimeServiceMock() {
  return {
    getAccessExpiresIn: jest.fn().mockReturnValue(MOCK_JWT_RUNTIME.accessExpiresIn),
    getAccessSecret: jest.fn().mockReturnValue(MOCK_JWT_RUNTIME.accessSecret),
    getRefreshExpiresIn: jest.fn().mockReturnValue(MOCK_JWT_RUNTIME.refreshExpiresIn),
    getRefreshSecret: jest.fn().mockReturnValue(MOCK_JWT_RUNTIME.refreshSecret),
    getRefreshIssuer: jest.fn().mockReturnValue(MOCK_JWT_RUNTIME.refreshIssuer),
    getRefreshAudience: jest.fn().mockReturnValue(MOCK_JWT_RUNTIME.refreshAudience),
  };
}

export const NOW = new Date('2026-01-01T00:00:00Z');

export const MOCK_USER = {
  id: USER_ID,
  username: tom.username,
} as UserEntity;

export const MOCK_REFRESH_SESSION: RefreshSessionEntity = {
  id: '1',
  user_id: USER_ID,
  jti: 'valid-jti',
  refresh_token_hash: createHash('sha256').update('valid-refresh-token').digest('hex'),
  expires_at: new Date(NOW.getTime() + 1000 * 60 * 60), // +1h
  revoked_at: null,
  replaced_by_jti: null,
  created_at: NOW,
  updated_at: NOW,
  user: MOCK_USER,
};

export const MOCK_REFRESH_PAYLOAD: RefreshTokenPayload = {
  sub: USER_ID,
  jti: 'valid-jti',
};
