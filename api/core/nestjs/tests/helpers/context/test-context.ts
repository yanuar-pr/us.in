import { Server } from 'http';
import { JwtService } from '@nestjs/jwt';
import { USERS } from '../../fixtures/users';
import { UserContext } from './test-context.interface';
import { authRequest } from '../auth/auth-request';
import { extractRefreshPayload } from '../auth/extract-refresh-payload';
import { deleteRefreshSessions, registerRefreshSession } from '../auth/refresh-session-registry';
import { DataSource } from 'typeorm';

export async function createUserContext(
  httpServer: Server,
  userKey: keyof typeof USERS,
): Promise<UserContext> {
  const user = USERS[userKey];

  const auth = await authRequest(httpServer, user.username, user.password);

  const ctx: UserContext = {
    auth,
    user,
  };

  return Object.freeze(ctx);
}

export async function deleteUserContext(
  ctx: UserContext,
  dataSource: DataSource,
  jwtService: JwtService,
): Promise<void> {
  const refreshPayload = extractRefreshPayload(ctx.auth.refreshToken, jwtService);
  registerRefreshSession(refreshPayload.jti);
  await deleteRefreshSessions(dataSource);
}
