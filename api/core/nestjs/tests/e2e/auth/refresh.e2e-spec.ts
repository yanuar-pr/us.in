import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import ms from 'ms';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { JwtService } from '@nestjs/jwt';
import { JwtRuntimeService } from '../../../src/modules/auth/services/jwt-runtime.service';
import { createTestModule } from '../../helpers/test-module';
import { DataSource } from 'typeorm';
import { ENDPOINTS } from '../../constants/endpoints';
import { AUTH_CONFIG } from '../../../src/modules/auth/constants/auth-config.constants';
import { AUTH } from '../../constants/auth.constants';
import { getData } from '../../helpers/http/assert-response';
import { createUserContext, deleteUserContext } from '../../helpers/context/test-context';
import { extractAccessPayload } from '../../helpers/auth/extract-access-payload';

describe('Auth Refresh', () => {
  let app: INestApplication;
  let httpServer: Server;
  let jwtService: JwtService;
  let jwtRuntimeService: JwtRuntimeService;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleRef = await createTestModule();
    app = await createTestApp(moduleRef);
    httpServer = app.getHttpServer() as Server;

    jwtService = moduleRef.get(JwtService);
    jwtRuntimeService = moduleRef.get(JwtRuntimeService);
    dataSource = moduleRef.get(DataSource);
  });

  afterAll(async () => {
    await shutdownTestApp(app);
  });

  describe('successful refresh', () => {
    it('should refresh access token successfully', async () => {
      const tom = await createUserContext(httpServer, 'TOM');

      try {
        const res = await tom.auth
          .post(ENDPOINTS.AUTH.REFRESH)
          .set('Cookie', [`${AUTH_CONFIG.COOKIE_NAME}=${tom.auth.refreshToken}`])
          .expect(HttpStatus.OK);

        // ---- Body contract ----
        const data = getData(res);

        // access token
        expect(data).toHaveProperty(AUTH.RESPONSE.ACCESS_TOKEN);
        expect(typeof data[AUTH.RESPONSE.ACCESS_TOKEN]).toBe('string');
        const accessToken = data[AUTH.RESPONSE.ACCESS_TOKEN] as string;

        // ---- Decode access token ----
        const accessPayload = extractAccessPayload(accessToken, jwtService);
        expect(accessPayload.sub).toBe(tom.user.id);
        expect(accessPayload.username).toBe(tom.user.username);
        expect(accessPayload.iss).toBe(jwtRuntimeService.getAccessIssuer());
        expect(accessPayload.aud).toBe(jwtRuntimeService.getAccessAudience());

        // TTL validation (config correctness)
        const accessTtl = (accessPayload.exp as number) - (accessPayload.iat as number);

        const accessExpiresIn = jwtRuntimeService.getAccessExpiresIn();
        const expectedAccessTtl = ms(accessExpiresIn) / 1000;

        expect(accessTtl).toBe(expectedAccessTtl);

        // refresh token
        expect(data).not.toHaveProperty(`${AUTH_CONFIG.COOKIE_NAME}`);
        expect(res.headers['set-cookie']).toBeUndefined();
      } finally {
        await deleteUserContext(tom, dataSource, jwtService);
      }
    });
  });
});
