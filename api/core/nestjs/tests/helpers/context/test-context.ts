import { Server } from 'http';
import { USERS } from '../../fixtures/users';
import { UserContext } from './test-context.interface';
import { authRequest } from '../auth/auth-request';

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
