import { Server } from 'http';
import request from 'supertest';
import { HttpStatus } from '@nestjs/common';
import { extractAccessToken } from './extract-access-token';

export async function fetchAccessToken(
  httpServer: Server,
  username: string,
  password: string,
): Promise<string> {
  const res = await request(httpServer)
    .post('/auth/login')
    .send({ username, password })
    .expect(HttpStatus.OK);

  return extractAccessToken(res);
}
