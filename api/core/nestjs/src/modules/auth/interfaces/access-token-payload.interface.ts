export interface AccessTokenPayload {
  sub: string;
  username: string;
  iat?: number;
  exp?: number;
  iss?: string;
  aud?: string;
}
