import { Server } from 'http';
import { JwtService } from '@nestjs/jwt';
import { createAuthenticatedRequest } from './create-authenticated-request';
import { AuthenticatedSession, AuthenticatedUser, UserContext } from './user-context.interface';
import { addRefreshSessionJti } from '../context/test-records';
import { extractRefreshPayload } from '../auth/extract-refresh-payload';
import { USERS } from '../../fixtures/users';
import { login } from '../auth/login';

export interface CreateE2eUserContextParams {
  httpServer: Server;
  userKey: keyof typeof USERS;
  jwtService: JwtService;
}

export async function createE2eUserContext({
  httpServer,
  userKey,
  jwtService,
}: CreateE2eUserContextParams): Promise<UserContext> {
  const currentUser = USERS[userKey];

  const { accessToken, refreshToken, userId } = await login(
    httpServer,
    currentUser.username,
    currentUser.password,
  );

  // refresh payload
  const refreshPayload = extractRefreshPayload(refreshToken, jwtService);

  addRefreshSessionJti(refreshPayload.jti);

  // auth
  const auth: AuthenticatedSession = {
    accessToken,
    refreshToken,
    refreshPayload,
  };

  // request
  const request = createAuthenticatedRequest(httpServer, accessToken);

  // user
  const user: AuthenticatedUser = {
    id: userId,
    username: currentUser.username,
    displayName: currentUser.displayName,
    password: currentUser.password,
  };

  const ctx: UserContext = {
    auth,
    request,
    user,
  };

  return Object.freeze(ctx);
}
