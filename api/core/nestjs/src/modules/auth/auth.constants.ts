export const AUTH_CONSTANTS = {
  COOKIE_NAME: 'access_token',
  COOKIE_HTTP_ONLY: true,
  COOKIE_SAME_SITE: 'lax',

  PASSWORD_ALGO_BCRYPT: 'bcrypt',
} as const;

export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: 'Invalid username or password',
  INVALID_LOGIN_RESPONSE: 'Invalid login response.',
  UNSUPPORTED_PASSWORD_ALGORITHM: 'Unsupported password algorithm',
} as const;
