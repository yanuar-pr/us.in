import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';

describe('Auth', () => {
  let app: INestApplication;
  let httpServer: Server;

  // Seed based records
  const VALID_USERNAME = 'tom';
  const VALID_PASSWORD = 'tom';
  const EXPECTED_DISPLAY_NAME = 'Tom';

  const INVALID_PASSWORD = 'wrong-password';

  const ENDPOINT = '/auth/login';

  beforeAll(async () => {
    app = await createTestApp();
    httpServer = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    await shutdownTestApp(app);
  });

  it(`POST ${ENDPOINT} - success`, async () => {
    const response = await request(httpServer)
      .post(ENDPOINT)
      .send({
        username: VALID_USERNAME,
        password: VALID_PASSWORD,
      })
      .expect(HttpStatus.OK);

    // ---- Body contract ----
    expect(response.body).toMatchObject({
      displayName: EXPECTED_DISPLAY_NAME,
    });

    // ---- Cookie contract ----
    expect(typeof response.headers).toBe('object');
    expect(response.headers).not.toBeNull();

    const rawSetCookie: unknown = response.headers['set-cookie'];
    expect(Array.isArray(rawSetCookie)).toBe(true);

    if (!Array.isArray(rawSetCookie)) {
      return; // stop further unsafe access
    }

    const setCookie = rawSetCookie as string[];

    const authCookie = setCookie.find((c) => c.startsWith('access_token='));
    expect(authCookie).toBeDefined();
    expect(authCookie).toContain('HttpOnly');
  });

  it(`POST ${ENDPOINT} - wrong password`, async () => {
    const response = await request(httpServer)
      .post(ENDPOINT)
      .send({
        username: VALID_USERNAME,
        password: INVALID_PASSWORD,
      })
      .expect(HttpStatus.UNAUTHORIZED);

    // ---- Error contract ----
    expect(response.body).toHaveProperty('statusCode', HttpStatus.UNAUTHORIZED);
    expect(response.body).toHaveProperty('message');
  });
});
