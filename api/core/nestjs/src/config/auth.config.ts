import ms from 'ms';
import type { StringValue } from 'ms';
import { getEnv } from 'src/common/env/env.helper';

export interface AuthConfig {
  cookie: {
    secure: boolean;
  };
  jwt: {
    accessToken: {
      expiresIn: StringValue;
    };
    secret: string;
  };
}

export const authConfig = (): AuthConfig => {
  // cookie
  const secure = getEnv('COOKIE_SECURE') === 'true';

  // jwt
  const accessTokenExpiresIn = getEnv('JWT_ACCESS_TOKEN_EXPIRES_IN');
  const secret = getEnv('JWT_SECRET');

  if (!ms(accessTokenExpiresIn as StringValue)) {
    throw new Error('JWT expires-in is invalid.');
  }

  return {
    cookie: {
      secure,
    },
    jwt: {
      accessToken: {
        expiresIn: accessTokenExpiresIn as StringValue,
      },
      secret,
    },
  };
};
