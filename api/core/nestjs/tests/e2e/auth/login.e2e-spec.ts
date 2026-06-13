import { HttpStatus } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { cleanupE2eApp, createE2eApp, shutdownE2eApp } from '../../helpers/e2e/e2e-app';
import { JwtService } from '@nestjs/jwt';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
// import ms from 'ms';
import { getData, getError } from '../../helpers/http/assert-response';
import { USERS } from '../../fixtures/users';
import { ENDPOINTS } from '../../constants/endpoints';
import { AUTH } from '../../constants/auth.constants';
import { APP_ERROR_CODES } from '../../../src/common/errors/app-error-codes';
import { extractRefreshToken } from '../../helpers/auth/extract-refresh-token';
import { extractRefreshPayload } from '../../helpers/auth/extract-refresh-payload';
import { extractAccessPayload } from '../../helpers/auth/extract-access-payload';
import { addRefreshSessionJti } from '../../helpers/context/test-records';
import { assertAccessPayload } from '../../helpers/auth/assert-access-payload';
import { assertRefreshPayload } from '../../helpers/auth/assert-refresh-payload';

describe('Auth Login', () => {
  let httpServer: Server;
  let jwtService: JwtService;
  let jwtRuntimeService: JwtRuntimeService;

  const tom = USERS.TOM;

  beforeAll(async () => {
    const e2eApp = await createE2eApp();
    httpServer = e2eApp.httpServer;

    jwtService = e2eApp.moduleRef.get(JwtService);
    jwtRuntimeService = e2eApp.moduleRef.get(JwtRuntimeService);
  });

  afterEach(async () => {
    await cleanupE2eApp();
  });

  afterAll(async () => {
    await shutdownE2eApp();
  });

  it(`POST ${ENDPOINTS.AUTH.LOGIN} - success`, async () => {
    const res = await request(httpServer)
      .post(ENDPOINTS.AUTH.LOGIN)
      .send({
        username: tom.username,
        password: tom.password,
      })
      .expect(HttpStatus.OK);

    // ---- Body contract ----
    const data = getData(res);

    // access token
    expect(data).toHaveProperty(AUTH.RESPONSE.ACCESS_TOKEN);
    expect(typeof data[AUTH.RESPONSE.ACCESS_TOKEN]).toBe('string');
    const accessToken = data[AUTH.RESPONSE.ACCESS_TOKEN] as string;

    // user
    expect(data).toHaveProperty('user');
    expect(typeof data['user']).toBe('object');
    const user = data['user'] as Record<string, unknown>;

    expect(user).toHaveProperty('id');
    expect(typeof user['id']).toBe('string');

    expect(user).toHaveProperty('displayName');
    expect(typeof user['displayName']).toBe('string');
    expect(user['displayName']).toBe(tom.displayName);

    const userId = user['id'] as string;

    // ---- Decode access token ----
    const accessPayload = extractAccessPayload(accessToken, jwtService);
    assertAccessPayload(accessPayload, userId, tom.username, jwtRuntimeService);

    // ---- Decode refresh token ----
    const refreshToken = extractRefreshToken(res);

    const refreshPayload = extractRefreshPayload(refreshToken, jwtService);
    assertRefreshPayload(refreshPayload, userId, jwtRuntimeService);
    // expect(refreshPayload.sub).toBe(userId);
    // expect(refreshPayload.iss).toBe(jwtRuntimeService.getRefreshIssuer());
    // expect(refreshPayload.aud).toBe(jwtRuntimeService.getRefreshAudience());

    addRefreshSessionJti(refreshPayload.jti);

    // // TTL validation (config correctness)
    // const refreshTtl = (refreshPayload.exp as number) - (refreshPayload.iat as number);

    // const refreshExpiresIn = jwtRuntimeService.getRefreshExpiresIn();
    // const expectedRefreshTtl = ms(refreshExpiresIn) / 1000;

    // expect(refreshTtl).toBe(expectedRefreshTtl);
  });

  it(`POST ${ENDPOINTS.AUTH.LOGIN} - wrong password`, async () => {
    const res = await request(httpServer)
      .post(ENDPOINTS.AUTH.LOGIN)
      .send({
        username: tom.username,
        password: 'wrong-password',
      })
      .expect(HttpStatus.UNAUTHORIZED);

    const err = getError(res);
    expect(err.code).toBe(APP_ERROR_CODES.INVALID_CREDENTIALS);
  });
});
