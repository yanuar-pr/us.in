import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { JwtService } from '@nestjs/jwt';
import { createTestModule } from '../../helpers/test-module';
import { AccessTokenPayload } from '../../../src/modules/auth/interfaces/access-token-payload.interface';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
import ms from 'ms';
import { getData } from '../../helpers/http/assert-response';

describe('Auth Login', () => {
  let app: INestApplication;
  let httpServer: Server;
  let jwtService: JwtService;
  let jwtRuntimeService: JwtRuntimeService;

  // Seed based records
  const VALID_USERNAME = 'tom';
  const VALID_PASSWORD = 'tom';
  const EXPECTED_DISPLAY_NAME = 'Tom';

  const INVALID_PASSWORD = 'wrong-password';

  const ENDPOINT = '/auth/login';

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

  it(`POST ${ENDPOINT} - success`, async () => {
    const res = await request(httpServer)
      .post(ENDPOINT)
      .send({
        username: VALID_USERNAME,
        password: VALID_PASSWORD,
      })
      .expect(HttpStatus.OK);

    // ---- Body contract ----
    // expect(res.body).toBeDefined();
    // expect(typeof res.body).toBe('object');

    // if (!res.body || typeof res.body !== 'object') {
    //   return;
    // }

    // const body = res.body as Record<string, unknown>;

    // // accessToken
    // expect(body).toHaveProperty('accessToken');
    // expect(typeof body['accessToken']).toBe('string');

    // const accessToken = body['accessToken'] as string;
    // expect(accessToken.length).toBeGreaterThan(10);

    // // user
    // expect(body).toHaveProperty('user');
    // expect(typeof body['user']).toBe('object');

    // const user = body['user'] as Record<string, unknown>;

    const data = getData(res);
    const accessToken = data['accessToken'] as string;

    // user
    expect(data).toHaveProperty('user');
    expect(typeof data['user']).toBe('object');
    const user = data['user'] as Record<string, unknown>;

    expect(user).toHaveProperty('id');
    expect(typeof user['id']).toBe('string');

    expect(user).toHaveProperty('displayName');
    expect(typeof user['displayName']).toBe('string');
    expect(user['displayName']).toBe(EXPECTED_DISPLAY_NAME);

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

  it(`POST ${ENDPOINT} - wrong password`, async () => {
    const res = await request(httpServer)
      .post(ENDPOINT)
      .send({
        username: VALID_USERNAME,
        password: INVALID_PASSWORD,
      })
      .expect(HttpStatus.UNAUTHORIZED);

    // ---- Error contract ----
    expect(res.body).toHaveProperty('statusCode', HttpStatus.UNAUTHORIZED);
    expect(res.body).toHaveProperty('message');
  });
});
