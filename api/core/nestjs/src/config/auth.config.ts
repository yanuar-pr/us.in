import ms from 'ms';
import type { StringValue } from 'ms';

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
  const secure = process.env.COOKIE_SECURE === 'true';

  // jwt
  const accessTokenExpiresIn = process.env.JWT_ACCESS_TOKEN_EXPIRES_IN;
  const secret = process.env.JWT_SECRET;

  if (!accessTokenExpiresIn) {
    throw new Error('JWT expires-in is not configured.');
  }

  if (!secret) {
    throw new Error('JWT secret is not configured.');
  }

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
