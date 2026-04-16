import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { getData } from '../../helpers/http/assert-response';
import { ENDPOINTS } from '../../constants/endpoints';

describe('Health (e2e)', () => {
  let app: INestApplication;
  let httpServer: Server;

  beforeAll(async () => {
    app = await createTestApp();
    httpServer = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    await shutdownTestApp(app);
  });

  it(`GET ${ENDPOINTS.SYSTEM.HEALTH} should return status ok`, async () => {
    const res = await request(httpServer).get(ENDPOINTS.SYSTEM.HEALTH).expect(HttpStatus.OK);

    const data = getData(res);
    expect(data).toEqual({
      status: 'ok',
    });
  });
});
