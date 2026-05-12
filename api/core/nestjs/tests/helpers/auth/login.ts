import { HttpStatus } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { extractAccessToken } from './extract-access-token';
import { extractRefreshToken } from './extract-refresh-token';
import { ENDPOINTS } from '../../constants/endpoints';
import { getUserIdFromLogin } from '../http/assert-response';

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  userId: string;
}

export async function login(
  httpServer: Server,
  username: string,
  password: string,
): Promise<LoginResult> {
  const res = await request(httpServer)
    .post(`${ENDPOINTS.AUTH.LOGIN}`)
    .send({ username, password })
    .expect(HttpStatus.OK);

  const accessToken = extractAccessToken(res);
  const refreshToken = extractRefreshToken(res);
  const userId = getUserIdFromLogin(res);

  return {
    accessToken,
    refreshToken,
    userId,
  };
}
