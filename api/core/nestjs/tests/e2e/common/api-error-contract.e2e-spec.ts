import { HttpStatus } from '@nestjs/common';
import { Server } from 'http';
import request from 'supertest';
import { createE2eApp, shutdownE2eApp } from '../../helpers/e2e/e2e-app';
import { HTTP_ERROR_CODES } from '../../../src/common/errors/http-error-codes';
import { getError } from '../../helpers/http/assert-response';

describe('API Error Contract', () => {
  let httpServer: Server;

  beforeAll(async () => {
    const e2eApp = await createE2eApp();
    httpServer = e2eApp.httpServer;
  });

  afterAll(async () => {
    await shutdownE2eApp();
  });

  it('should always return error wrapper shape', async () => {
    const res = await request(httpServer).get('/non-existing-route').expect(HttpStatus.NOT_FOUND);

    const err = getError(res);
    expect(err.code).toBe(HTTP_ERROR_CODES.NOT_FOUND);
  });
});
