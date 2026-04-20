import { HttpStatus, INestApplication } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createTestApp, shutdownTestApp } from '../../helpers/test-app';
import { HTTP_ERROR_CODES } from '../../../src/common/errors/http-error-codes';
import { getError } from '../../helpers/http/assert-response';

describe('API Error Contract', () => {
  let app: INestApplication;
  let httpServer: Server;

  beforeAll(async () => {
    app = await createTestApp();
    httpServer = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    await shutdownTestApp(app);
  });

  it('should always return error wrapper shape', async () => {
    const res = await request(httpServer).get('/non-existing-route').expect(HttpStatus.NOT_FOUND);

    const err = getError(res);
    expect(err.code).toBe(HTTP_ERROR_CODES.NOT_FOUND);
  });
});
