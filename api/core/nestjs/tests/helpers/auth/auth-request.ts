import { Server } from 'http';
import request from 'supertest';
import { fetchAccessToken } from './fetch-access-token';
import { AuthClient } from '../context/test-context.interface';
import { AUTH } from '../../constants/auth.constants';

export async function authRequest(
  httpServer: Server,
  username: string,
  password: string,
): Promise<AuthClient> {
  const token = await fetchAccessToken(httpServer, username, password);

  const withAuth = (req: request.Test) =>
    req.set(AUTH.HEADER.AUTHORIZATION, `${AUTH.HEADER.SCHEME.BEARER} ${token}`);

  return {
    get: (url: string) => withAuth(request(httpServer).get(url)),
    post: (url: string) => withAuth(request(httpServer).post(url)),
    patch: (url: string) => withAuth(request(httpServer).patch(url)),
    delete: (url: string) => withAuth(request(httpServer).delete(url)),
  };
}
