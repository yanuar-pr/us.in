import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { createTestModule } from '../../helpers/test-module';
import { TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AUTH_CONSTANTS } from '../../../src/modules/auth/auth.constants';

describe('Auth GetMe', () => {
  let moduleRef: TestingModule;
  let app: INestApplication;
  let httpServer: Server;
  let jwtService: JwtService;

  const ENDPOINT = '/auth/me';

  beforeAll(async () => {
    moduleRef = await createTestModule();
    app = await createTestApp(moduleRef);
    httpServer = app.getHttpServer() as Server;

    jwtService = moduleRef.get(JwtService);
  });

  afterAll(async () => {
    await shutdownTestApp(app);
  });

  it(`GET ${ENDPOINT} - should return user info when token is valid`, async () => {
    const payload = {
      sub: 1,
      username: 'testuser',
    };

    const token = jwtService.sign(payload);

    const res = await request(httpServer)
      .get(ENDPOINT)
      .set('Cookie', [`${AUTH_CONSTANTS.COOKIE_NAME}=${token}`])
      .expect(HttpStatus.OK);

    expect(res.body).toMatchObject({
      id: 1,
      username: 'testuser',
    });

    expect(res.body).toHaveProperty('issuedAt');
    expect(res.body).toHaveProperty('expiresAt');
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
