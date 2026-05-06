export interface CreateRefreshSessionInput {
  userId: string;
  jti: string;
  refreshTokenHash: string;
  expiresAt: Date;
}
