import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { createTestModule } from '../../helpers/test-module';
import { getData } from '../../helpers/http/assert-response';
import { createUserContext } from '../../helpers/context/test-context';

describe('Auth GetMe', () => {
  let app: INestApplication;
  let httpServer: Server;

  const ENDPOINT = '/auth/me';

  beforeAll(async () => {
    const moduleRef = await createTestModule();
    app = await createTestApp(moduleRef);
    httpServer = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    await shutdownTestApp(app);
  });

  it(`GET ${ENDPOINT} - should return user info when token is valid`, async () => {
    const tom = await createUserContext(httpServer, 'TOM');
    const res = await tom.auth.get(ENDPOINT).expect(HttpStatus.OK);

    // user
    const user = getData(res);

    expect(user).toHaveProperty('id');
    expect(user).toHaveProperty('username');
    expect(user).toHaveProperty('issuedAt');
    expect(user).toHaveProperty('expiresAt');

    expect(user['username']).toBe(tom.user.username);
  });

  it(`GET ${ENDPOINT} - should return unauthorized when token is missing`, async () => {
    await request(httpServer).get(ENDPOINT).expect(HttpStatus.UNAUTHORIZED);
  });

  it(`GET ${ENDPOINT} - should return unauthorized when token is invalid`, async () => {
    await request(httpServer)
      .get(ENDPOINT)
      .set('Authorization', 'Bearer invalid.token.here')
      .expect(HttpStatus.UNAUTHORIZED);
  });
});
