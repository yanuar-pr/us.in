import { RequestWithCookies } from '../interfaces/request-with-cookies.interface';

/**
 * Strongly typed wrapper around passport-jwt extractor
 */
export function extractJwt(): (req: unknown) => string | null {
  return (req: unknown): string | null => {
    const request = req as RequestWithCookies;

    const token = request.cookies?.access_token;

    return typeof token === 'string' ? token : null;
  };
}
