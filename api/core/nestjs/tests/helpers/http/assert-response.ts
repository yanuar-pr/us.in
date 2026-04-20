import { Response } from 'supertest';
import { ApiErrorBody } from './types';
import { APP_ERROR_CODES, AppErrorCode } from '../../../src/common/errors/app-error-codes';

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

// Error Helpers

const ERROR_CODE_VALUES = Object.values(APP_ERROR_CODES) as readonly AppErrorCode[];

function assertValidErrorCode(code: unknown): asserts code is string {
  expect(typeof code).toBe('string');
  expect(ERROR_CODE_VALUES.includes(code as AppErrorCode)).toBe(true);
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
