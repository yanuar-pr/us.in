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
import { ERROR_CODES } from '../../../src/common/errors/error-codes';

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

    // ---- Decode token ----
    const decoded = jwtService.decode<unknown>(accessToken);

    expect(decoded).not.toBeNull();
    expect(typeof decoded).toBe('object');
    expect(decoded).toHaveProperty('iat');
    expect(decoded).toHaveProperty('exp');
    expect(decoded).toHaveProperty('iss');
    expect(decoded).toHaveProperty('aud');

    const claims = decoded as Record<string, unknown>;
    expect(claims['iss']).toBe(jwtRuntimeService.getAccessIssuer());
    expect(claims['aud']).toBe(jwtRuntimeService.getAccessAudience());

    const payload = decoded as AccessTokenPayload;
    expect(payload.iat).toBeDefined();
    expect(payload.exp).toBeDefined();

    // ---- TTL validation (config correctness) ----
    const ttl = (payload.exp as number) - (payload.iat as number);

    const expiresIn = jwtRuntimeService.getAccessExpiresIn();
    const expectedTtl = ms(expiresIn) / 1000;

    expect(ttl).toBe(expectedTtl);
  });

  it(`POST ${ENDPOINTS.AUTH.LOGIN} - wrong password`, async () => {
    const res = await request(httpServer)
      .post(ENDPOINTS.AUTH.LOGIN)
      .send({
        username: tom.username,
        password: 'wrong-password',
      })
      .expect(HttpStatus.UNAUTHORIZED);

    // ---- Error contract ----
    // expect(res.body).toHaveProperty('statusCode', HttpStatus.UNAUTHORIZED);
    // expect(res.body).toHaveProperty('message');

    const err = getError(res);
    expect(err.code).toBe(ERROR_CODES.INVALID_CREDENTIALS);
  });
});
