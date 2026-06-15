import { Test } from 'supertest';
import { RefreshTokenPayload } from '../../../src/modules/auth/interfaces/refresh-token-payload.interface';

export interface AuthenticatedSession {
  accessToken: string;
  refreshToken: string;
  refreshPayload: RefreshTokenPayload;
}

export interface AuthenticatedUser {
  id: string;
  username: string;
  password: string;
  displayName: string;
}

export interface AuthenticatedRequestContext {
  get: (url: string) => Test;
  post: (url: string) => Test;
  patch: (url: string) => Test;
  delete: (url: string) => Test;
}

export interface UserContext {
  auth: AuthenticatedSession;
  request: AuthenticatedRequestContext;
  user: AuthenticatedUser;
}
