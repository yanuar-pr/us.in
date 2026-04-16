import { Response } from 'supertest';

export function assertBody(res: Response): void {
  expect(res.body).toBeDefined();
  expect(typeof res.body).toBe('object');
  expect(res.body).not.toBeNull();
}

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
