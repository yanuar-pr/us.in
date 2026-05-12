import { Test } from 'supertest';

export interface AuthClient {
  get: (url: string) => Test;
  post: (url: string) => Test;
  patch: (url: string) => Test;
  delete: (url: string) => Test;
  refreshToken: string;
}

export interface TestUser {
  username: string;
  password: string;
  displayName: string;
}

export interface UserContext {
  auth: AuthClient;
  user: TestUser;
}
