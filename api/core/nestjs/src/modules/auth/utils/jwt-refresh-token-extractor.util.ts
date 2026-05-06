import { AUTH_CONFIG } from '../constants/auth-config.constants';
import { RequestWithCookies } from '../interfaces/request-with-cookies.interface';

export function extractRefreshToken(req: RequestWithCookies): string | null {
  return req.cookies?.[AUTH_CONFIG.COOKIE_NAME] ?? null;
}
