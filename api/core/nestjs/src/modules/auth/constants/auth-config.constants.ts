export const AUTH_CONFIG = {
  COOKIE_NAME: 'refresh_token',
  COOKIE_HTTP_ONLY: true,
  COOKIE_SAME_SITE: 'lax',

  PASSWORD_ALGO_BCRYPT: 'bcrypt',
} as const;
