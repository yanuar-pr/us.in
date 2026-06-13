import { JwtService } from '@nestjs/jwt';
import { AuthenticatedSession, AuthenticatedUser, UserContext } from './user-context.interface';
import { AuthService } from '../../../src/modules/auth/services/auth.service';
import { USERS } from '../../fixtures/users';
import { extractRefreshPayload } from '../auth/extract-refresh-payload';
import { addRefreshSessionJti } from '../context/test-records';

export interface CreateIntegrationUserContextParams {
  service: AuthService;
  userKey: keyof typeof USERS;
  jwtService: JwtService;
}

export async function createIntegrationUserContext({
  service,
  userKey,
  jwtService,
}: CreateIntegrationUserContextParams): Promise<UserContext> {
  const currentUser = USERS[userKey];

  const loginResult = await service.login(currentUser.username, currentUser.password);

  // refresh payload
  const refreshPayload = extractRefreshPayload(loginResult.refreshToken, jwtService);

  addRefreshSessionJti(refreshPayload.jti);

  // auth
  const auth: AuthenticatedSession = {
    accessToken: loginResult.accessToken,
    refreshToken: loginResult.refreshToken,
    refreshPayload,
  };

  // user
  const user: AuthenticatedUser = {
    id: loginResult.user.id,
    username: currentUser.username,
    displayName: currentUser.displayName,
    password: currentUser.password,
  };

  const ctx: UserContext = {
    auth,
    user,
  };

  return Object.freeze(ctx);
}
