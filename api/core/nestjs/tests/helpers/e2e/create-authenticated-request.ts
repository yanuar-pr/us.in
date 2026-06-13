import { Server } from 'http';
import request from 'supertest';
import { AuthenticatedRequestContext } from './user-context.interface';
import { AUTH } from '../../constants/auth.constants';

export function createAuthenticatedRequest(
  httpServer: Server,
  accessToken: string,
): AuthenticatedRequestContext {
  const withAuth = (req: request.Test) =>
    req.set(AUTH.HEADER.AUTHORIZATION, `${AUTH.HEADER.SCHEME.BEARER} ${accessToken}`);

  return {
    get: (url: string) => withAuth(request(httpServer).get(url)),
    post: (url: string) => withAuth(request(httpServer).post(url)),
    patch: (url: string) => withAuth(request(httpServer).patch(url)),
    delete: (url: string) => withAuth(request(httpServer).delete(url)),
  };
}
