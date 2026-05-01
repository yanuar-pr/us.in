import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { JwtService } from '@nestjs/jwt';
import { createTestModule } from '../../helpers/test-module';
import { AccessTokenPayload } from '../../../src/modules/auth/interfaces/access-token-payload.interface';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
import ms from 'ms';
import { getData, getError } from '../../helpers/http/assert-response';
import { USERS } from '../../fixtures/users';
import { ENDPOINTS } from '../../constants/endpoints';
import { AUTH } from '../../constants/auth.constants';
import { APP_ERROR_CODES } from '../../../src/common/errors/app-error-codes';

describe('Auth Login', () => {
  let app: INestApplication;
  let httpServer: Server;
  let jwtService: JwtService;
  let jwtRuntimeService: JwtRuntimeService;

  const tom = USERS.TOM;

  beforeAll(async () => {
    const moduleRef = await createTestModule();
    app = await createTestApp(moduleRef);
    httpServer = app.getHttpServer() as Server;

    jwtService = moduleRef.get(JwtService);
    jwtRuntimeService = moduleRef.get(JwtRuntimeService);
  });

  afterAll(async () => {
    await shutdownTestApp(app);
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

    // ---- Decode access token ----
    const decodedAccess = jwtService.decode<unknown>(accessToken);

    expect(decodedAccess).not.toBeNull();
    expect(typeof decodedAccess).toBe('object');
    expect(decodedAccess).toHaveProperty('iat');
    expect(decodedAccess).toHaveProperty('exp');
    expect(decodedAccess).toHaveProperty('iss');
    expect(decodedAccess).toHaveProperty('aud');

    const accessClaims = decodedAccess as Record<string, unknown>;
    expect(accessClaims['iss']).toBe(jwtRuntimeService.getAccessIssuer());
    expect(accessClaims['aud']).toBe(jwtRuntimeService.getAccessAudience());

    const accessPayload = decodedAccess as AccessTokenPayload;
    expect(accessPayload.iat).toBeDefined();
    expect(accessPayload.exp).toBeDefined();

    // TTL validation (config correctness)
    const accessTtl = (accessPayload.exp as number) - (accessPayload.iat as number);

    const accessExpiresIn = jwtRuntimeService.getAccessExpiresIn();
    const expectedAccessTtl = ms(accessExpiresIn) / 1000;

    expect(accessTtl).toBe(expectedAccessTtl);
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
