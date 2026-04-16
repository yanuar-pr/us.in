import { Response } from 'supertest';

export function assertBody(
  res: Response,
): asserts res is Response & { body: Record<string, unknown> } {
  expect(res.body).toBeDefined();
  expect(typeof res.body).toBe('object');
  expect(res.body).not.toBeNull();
}

export function assertDataWrapper(res: Response): void {
  assertBody(res);

  const body = res.body as Record<string, unknown>;

  expect(body).toHaveProperty('data');
  expect(typeof body['data']).toBe('object');
  expect(body['data']).not.toBeNull();
}

export function getData(res: Response): Record<string, unknown> {
  assertDataWrapper(res);

  const body = res.body as Record<string, unknown>;
  return body['data'] as Record<string, unknown>;
}
