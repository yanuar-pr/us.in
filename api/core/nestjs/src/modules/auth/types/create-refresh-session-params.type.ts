export interface CreateRefreshSessionParams {
  userId: string;
  jti: string;
  refreshTokenHash: string;
  expiresAt: Date;
}
