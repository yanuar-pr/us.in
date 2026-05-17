import { HttpStatus } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { cleanupE2eApp, createE2eApp, shutdownE2eApp } from '../../helpers/e2e/e2e-app';
import { getData, getError } from '../../helpers/http/assert-response';
import { createE2eUserContext } from '../../helpers/e2e/create-e2e-user-context';
import { ENDPOINTS } from '../../constants/endpoints';
import { AUTH } from '../../constants/auth.constants';
import { APP_ERROR_CODES } from '../../../src/common/errors/app-error-codes';
import { JwtService } from '@nestjs/jwt';

describe('Auth GetMe', () => {
  let httpServer: Server;
  let jwtService: JwtService;

  beforeAll(async () => {
    const e2eApp = await createE2eApp();
    httpServer = e2eApp.httpServer;

    jwtService = e2eApp.moduleRef.get(JwtService);
  });

  afterEach(async () => {
    await cleanupE2eApp();
  });

  afterAll(async () => {
    await shutdownE2eApp();
  });

  it(`GET ${ENDPOINTS.AUTH.ME} - should return user info when token is valid`, async () => {
    const tom = await createE2eUserContext({ httpServer, userKey: 'TOM', jwtService });

    try {
      const res = await tom.request.get(ENDPOINTS.AUTH.ME).expect(HttpStatus.OK);

      // user
      const user = getData(res);

      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('username');
      expect(user).toHaveProperty('issuedAt');
      expect(user).toHaveProperty('expiresAt');

      expect(user['username']).toBe(tom.user.username);
    } finally {
      // await deleteUserContext(tom, dataSource, jwtService);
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
