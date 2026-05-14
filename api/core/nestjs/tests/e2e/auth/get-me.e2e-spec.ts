import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { createTestModule } from '../../helpers/test-module';
import { getData, getError } from '../../helpers/http/assert-response';
import { createUserContext, deleteUserContext } from '../../helpers/context/test-context';
import { ENDPOINTS } from '../../constants/endpoints';
import { AUTH } from '../../constants/auth.constants';
import { APP_ERROR_CODES } from '../../../src/common/errors/app-error-codes';
import { DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';

describe('Auth GetMe', () => {
  let app: INestApplication;
  let httpServer: Server;
  let jwtService: JwtService;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleRef = await createTestModule();
    app = await createTestApp(moduleRef);
    httpServer = app.getHttpServer() as Server;

    jwtService = moduleRef.get(JwtService);
    dataSource = moduleRef.get(DataSource);
  });

  afterAll(async () => {
    await shutdownTestApp(app);
  });

  it(`GET ${ENDPOINTS.AUTH.ME} - should return user info when token is valid`, async () => {
    const tom = await createUserContext(httpServer, 'TOM');

    try {
      const res = await tom.auth.get(ENDPOINTS.AUTH.ME).expect(HttpStatus.OK);

      // user
      const user = getData(res);

      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('username');
      expect(user).toHaveProperty('issuedAt');
      expect(user).toHaveProperty('expiresAt');

      expect(user['username']).toBe(tom.user.username);
    } finally {
      await deleteUserContext(tom, dataSource, jwtService);
    }
  });

  it(`GET ${ENDPOINTS.AUTH.ME} - should return unauthorized when token is missing`, async () => {
    const res = await request(httpServer).get(ENDPOINTS.AUTH.ME).expect(HttpStatus.UNAUTHORIZED);

    const err = getError(res);
    expect(err.code).toBe(APP_ERROR_CODES.UNAUTHORIZED);
  });

  it(`GET ${ENDPOINTS.AUTH.ME} - should return unauthorized when token is invalid`, async () => {
    const res = await request(httpServer)
      .get(ENDPOINTS.AUTH.ME)
      .set(AUTH.HEADER.AUTHORIZATION, `${AUTH.HEADER.SCHEME.BEARER} invalid.token.here`)
      .expect(HttpStatus.UNAUTHORIZED);

    const err = getError(res);
    expect(err.code).toBe(APP_ERROR_CODES.UNAUTHORIZED);
  });
});
