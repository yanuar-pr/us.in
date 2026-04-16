import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { createTestModule } from '../../helpers/test-module';
import { AUTH_CONSTANTS } from '../../../src/modules/auth/auth.constants';
import { getData } from '../../helpers/http/assert-response';

describe('Auth GetMe', () => {
  let app: INestApplication;
  let httpServer: Server;

  // Seed based records
  const VALID_USERNAME = 'tom';
  const VALID_PASSWORD = 'tom';

  const ENDPOINT = '/auth/me';
  const LOGIN_ENDPOINT = '/auth/login';

  beforeAll(async () => {
    const moduleRef = await createTestModule();
    app = await createTestApp(moduleRef);
    httpServer = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    await shutdownTestApp(app);
  });

  it(`GET ${ENDPOINT} - should return user info when token is valid`, async () => {
    // ---- Login to get real token ----
    const loginRes = await request(httpServer)
      .post(LOGIN_ENDPOINT)
      .send({
        username: VALID_USERNAME,
        password: VALID_PASSWORD,
      })
      .expect(HttpStatus.OK);

    const loginData = getData(loginRes);
    const accessToken = loginData['accessToken'] as string;

    // ---- Call protected endpoint with Authorization header ----
    const res = await request(httpServer)
      .get(ENDPOINT)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(HttpStatus.OK);

    // body
    expect(res.body).toBeDefined();
    expect(typeof res.body).toBe('object');

    if (!res.body || typeof res.body !== 'object') {
      return;
    }

    // user
    const user = res.body as Record<string, unknown>;

    expect(user).toHaveProperty('id');
    expect(user).toHaveProperty('username');
    expect(user).toHaveProperty('issuedAt');
    expect(user).toHaveProperty('expiresAt');

    expect(typeof user['username']).toBe('string');
    expect(user['username']).toBe(VALID_USERNAME);
  });

  it(`GET ${ENDPOINT} - should return unauthorized when token is missing`, async () => {
    await request(httpServer).get(ENDPOINT).expect(HttpStatus.UNAUTHORIZED);
  });

  it(`GET ${ENDPOINT} - should return unauthorized when token is invalid`, async () => {
    await request(httpServer)
      .get(ENDPOINT)
      .set('Cookie', [`${AUTH_CONSTANTS.COOKIE_NAME}=invalid.token.here`])
      .expect(HttpStatus.UNAUTHORIZED);
  });
});
