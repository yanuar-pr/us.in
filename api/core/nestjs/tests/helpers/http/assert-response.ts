import { Response } from 'supertest';
import { ApiErrorBody } from './types';
import { APP_ERROR_CODES, AppErrorCode } from '../../../src/common/errors/app-error-codes';
import { HTTP_ERROR_CODES, HttpErrorCode } from '../../../src/common/errors/http-error-codes';

export function assertBody(res: Response): void {
  expect(res.body).toBeDefined();
  expect(typeof res.body).toBe('object');
  expect(res.body).not.toBeNull();
}

// Data Helpers

export function assertDataWrapper(res: Response): void {
  assertBody(res);

  const body = res.body as Record<string, unknown>;

  expect(body).toHaveProperty('data');

  if (!('data' in body)) {
    throw new Error('Missing response.body.data');
  }

  expect(typeof body['data']).toBe('object');
  expect(body['data']).not.toBeNull();
}

export function getData(res: Response): Record<string, unknown> {
  assertDataWrapper(res);

  const body = res.body as Record<string, unknown>;
  return body['data'] as Record<string, unknown>;
}

export function getUserIdFromLogin(res: Response): string {
  const data = getData(res);
  expect(data).toHaveProperty('user');
  expect(typeof data['user']).toBe('object');

  const user = data['user'] as Record<string, unknown>;
  expect(user).toHaveProperty('id');
  expect(typeof user['id']).toBe('string');

  const userId = user['id'] as string;

  return userId;
}

// Error Helpers

const APP_ERROR_CODE_VALUES = Object.values(APP_ERROR_CODES) as readonly AppErrorCode[];
const HTTP_ERROR_CODE_VALUES = Object.values(HTTP_ERROR_CODES) as readonly HttpErrorCode[];

function assertValidErrorCode(code: unknown): asserts code is string {
  expect(typeof code).toBe('string');

  const isAppErrorCode = APP_ERROR_CODE_VALUES.includes(code as AppErrorCode);
  const isHttpErrorCode = HTTP_ERROR_CODE_VALUES.includes(code as HttpErrorCode);

  expect(isAppErrorCode || isHttpErrorCode).toBe(true);
}

export function assertErrorWrapper(res: Response): void {
  assertBody(res);

  const body = res.body as Record<string, unknown>;

  expect(body).toHaveProperty('error');

  if (!('error' in body)) {
    throw new Error('Missing response.body.error');
  }

  expect(typeof body['error']).toBe('object');
  expect(body['error']).not.toBeNull();

  const err = body['error'] as Record<string, unknown>;

  // Shape aligned with ApiErrorResponse (see src/common/responses/api-error-response.interface.ts)
  expect(err).toHaveProperty('code');
  expect(err).toHaveProperty('message');

  expect(typeof err['code']).toBe('string');
  expect(typeof err['message']).toBe('string');

  assertValidErrorCode(err['code']);
}

export function getError(res: Response): ApiErrorBody {
  assertErrorWrapper(res);

  const body = res.body as Record<string, unknown>;
  return body['error'] as ApiErrorBody;
}
