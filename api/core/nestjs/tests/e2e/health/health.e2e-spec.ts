import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { getData } from '../../helpers/http/assert-response';

describe('Health (e2e)', () => {
  let app: INestApplication;
  let httpServer: Server;

  const ENDPOINT = '/health';

  beforeAll(async () => {
    app = await createTestApp();
    httpServer = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    await shutdownTestApp(app);
  });

  it(`GET ${ENDPOINT} should return status ok`, async () => {
    const res = await request(httpServer).get(ENDPOINT).expect(HttpStatus.OK);

    const data = getData(res);
    expect(data).toEqual({
      status: 'ok',
    });
  });
});
