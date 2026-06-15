import { ExtractJwt } from 'passport-jwt';

/**
 * Extract access token from Authorization header (Bearer)
 */
export function extractAccessToken() {
  return ExtractJwt.fromAuthHeaderAsBearerToken();
}
