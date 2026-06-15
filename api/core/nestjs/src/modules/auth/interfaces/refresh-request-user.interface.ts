import { RefreshTokenPayload } from './refresh-token-payload.interface';

export interface RefreshRequestUser extends RefreshTokenPayload {
  refreshToken: string;
}
