import { Response } from 'supertest';
import { getData } from '../http/assert-response';

export function extractAccessToken(res: Response): string {
  const data = getData(res);

  expect(data).toHaveProperty('accessToken');
  expect(typeof data['accessToken']).toBe('string');

  return data['accessToken'] as string;
}
