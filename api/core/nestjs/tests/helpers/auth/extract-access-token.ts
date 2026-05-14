import { Response } from 'supertest';
import { getData } from '../http/assert-response';
import { AUTH } from '../../constants/auth.constants';

export function extractAccessToken(res: Response): string {
  const data = getData(res);

  expect(data).toHaveProperty(AUTH.RESPONSE.ACCESS_TOKEN);
  expect(typeof data[AUTH.RESPONSE.ACCESS_TOKEN]).toBe('string');
  expect(data[AUTH.RESPONSE.ACCESS_TOKEN]).not.toBe('');

  return data[AUTH.RESPONSE.ACCESS_TOKEN] as string;
}
