import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { JwtService } from '@nestjs/jwt';
import { createTestModule } from '../../helpers/test-module';
import { AccessTokenPayload } from '../../../src/modules/auth/interfaces/access-token-payload.interface';
import { RefreshTokenPayload } from '../../../src/modules/auth/interfaces/refresh-token-payload.interface';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
import ms from 'ms';
import { getData, getError } from '../../helpers/http/assert-response';
import { USERS } from '../../fixtures/users';
import { ENDPOINTS } from '../../constants/endpoints';
import { AUTH } from '../../constants/auth.constants';
import { APP_ERROR_CODES } from '../../../src/common/errors/app-error-codes';
import { DataSource } from 'typeorm';
import { RefreshSessionEntity } from '../../../src/modules/auth/entities/refresh-session.entity';
import { extractRefreshToken } from '../../helpers/auth/extract-refresh-token';

describe('Auth Login', () => {
  let app: INestApplication;
  let httpServer: Server;
  let jwtService: JwtService;
  let jwtRuntimeService: JwtRuntimeService;
  let dataSource: DataSource;
  let createdRefreshSessionJtis: string[] = [];

  const tom = USERS.TOM;

  beforeAll(async () => {
    const moduleRef = await createTestModule();
    app = await createTestApp(moduleRef);
    httpServer = app.getHttpServer() as Server;

    jwtService = moduleRef.get(JwtService);
    jwtRuntimeService = moduleRef.get(JwtRuntimeService);
    dataSource = moduleRef.get(DataSource);
  });

  afterEach(async () => {
    if (createdRefreshSessionJtis.length > 0) {
      const refreshSessionRepository = dataSource.getRepository(RefreshSessionEntity);

      for (const jti of createdRefreshSessionJtis) {
        await refreshSessionRepository.delete({ jti });
      }

      createdRefreshSessionJtis = [];
    }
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
    expect(decodedAccess).toHaveProperty('sub');
    expect(decodedAccess).toHaveProperty('username');
    expect(decodedAccess).toHaveProperty('iat');
    expect(decodedAccess).toHaveProperty('exp');
    expect(decodedAccess).toHaveProperty('iss');
    expect(decodedAccess).toHaveProperty('aud');

    const accessClaims = decodedAccess as Record<string, unknown>;
    expect(accessClaims['iss']).toBe(jwtRuntimeService.getAccessIssuer());
    expect(accessClaims['aud']).toBe(jwtRuntimeService.getAccessAudience());

    const accessPayload = decodedAccess as AccessTokenPayload;
    expect(accessClaims.sub).toBe(user['id']);
    expect(accessClaims.username).toBe(tom.username);
    expect(accessPayload.iat).toBeDefined();
    expect(accessPayload.exp).toBeDefined();

    // TTL validation (config correctness)
    const accessTtl = (accessPayload.exp as number) - (accessPayload.iat as number);

    const accessExpiresIn = jwtRuntimeService.getAccessExpiresIn();
    const expectedAccessTtl = ms(accessExpiresIn) / 1000;

    expect(accessTtl).toBe(expectedAccessTtl);

    // ---- Decode refresh token ----
    const refreshToken = extractRefreshToken(res);
    const decodedRefresh = jwtService.decode<unknown>(refreshToken);

    expect(decodedRefresh).not.toBeNull();
    expect(typeof decodedRefresh).toBe('object');
    expect(decodedRefresh).toHaveProperty('sub');
    expect(decodedRefresh).toHaveProperty('jti');
    expect(decodedRefresh).toHaveProperty('iat');
    expect(decodedRefresh).toHaveProperty('exp');
    expect(decodedRefresh).toHaveProperty('iss');
    expect(decodedRefresh).toHaveProperty('aud');

    const refreshPayload = decodedRefresh as RefreshTokenPayload;
    expect(refreshPayload.sub).toBe(user['id']);
    expect(typeof refreshPayload.jti).toBe('string');
    expect(refreshPayload.iss).toBe(jwtRuntimeService.getRefreshIssuer());
    expect(refreshPayload.aud).toBe(jwtRuntimeService.getRefreshAudience());
    expect(refreshPayload.iat).toBeDefined();
    expect(refreshPayload.exp).toBeDefined();
    createdRefreshSessionJtis.push(refreshPayload.jti);

    // TTL validation (config correctness)
    const refreshTtl = (refreshPayload.exp as number) - (refreshPayload.iat as number);

    const refreshExpiresIn = jwtRuntimeService.getRefreshExpiresIn();
    const expectedRefreshTtl = ms(refreshExpiresIn) / 1000;

    expect(refreshTtl).toBe(expectedRefreshTtl);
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
