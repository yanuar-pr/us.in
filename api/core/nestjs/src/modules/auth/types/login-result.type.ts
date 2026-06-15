export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    displayName: string;
  };
}
