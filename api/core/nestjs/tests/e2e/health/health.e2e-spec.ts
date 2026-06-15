import { HttpStatus } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createE2eApp, shutdownE2eApp } from '../../helpers/e2e/e2e-app';
import { getData } from '../../helpers/http/assert-response';
import { ENDPOINTS } from '../../constants/endpoints';

describe('Health', () => {
  let httpServer: Server;

  beforeAll(async () => {
    const e2eApp = await createE2eApp();
    httpServer = e2eApp.httpServer;
  });

  afterAll(async () => {
    await shutdownE2eApp();
  });

  it(`GET ${ENDPOINTS.SYSTEM.HEALTH} should return status ok`, async () => {
    const res = await request(httpServer).get(ENDPOINTS.SYSTEM.HEALTH).expect(HttpStatus.OK);

    const data = getData(res);
    expect(data).toEqual({
      status: 'ok',
    });
  });
});
