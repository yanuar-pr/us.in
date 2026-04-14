export interface AccessTokenPayload {
  sub: number;
  username: string;
  iat?: number;
  exp?: number;
}
