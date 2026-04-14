import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { createTestModule } from '../../helpers/test-module';
// import { JwtService } from '@nestjs/jwt';
import { AUTH_CONSTANTS } from '../../../src/modules/auth/auth.constants';

describe('Auth GetMe', () => {
  let app: INestApplication;
  let httpServer: Server;
  // let jwtService: JwtService;

  // Seed based records
  const VALID_USERNAME = 'tom';
  const VALID_PASSWORD = 'tom';

  const ENDPOINT = '/auth/me';
  const LOGIN_ENDPOINT = '/auth/login';

  beforeAll(async () => {
    const moduleRef = await createTestModule();
    app = await createTestApp(moduleRef);
    httpServer = app.getHttpServer() as Server;

    // jwtService = moduleRef.get(JwtService);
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

    const loginBody = loginRes.body as Record<string, unknown>;
    const accessToken = loginBody['accessToken'] as string;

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

    // const payload = {
    //   sub: '1',
    //   username: 'testuser',
    // };
    // const token = jwtService.sign(payload);
    // const res = await request(httpServer)
    //   .get(ENDPOINT)
    //   .set('Cookie', [`${AUTH_CONSTANTS.COOKIE_NAME}=${token}`])
    //   .expect(HttpStatus.OK);
    // expect(res.body).toMatchObject({
    //   id: '1',
    //   username: 'testuser',
    // });
    // expect(res.body).toHaveProperty('issuedAt');
    // expect(res.body).toHaveProperty('expiresAt');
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
