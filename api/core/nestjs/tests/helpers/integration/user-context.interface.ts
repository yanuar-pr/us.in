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

export interface UserContext {
  auth: AuthenticatedSession;
  user: AuthenticatedUser;
}
