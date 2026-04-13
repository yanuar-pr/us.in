import ms from 'ms';
import type { StringValue } from 'ms';
import { toBoolean } from '../common/config/config.helper';
import { getEnv } from '../common/env/env.helper';

export interface AuthConfig {
  cookie: {
    secure: boolean;
  };
  jwt: {
    accessToken: {
      secret: string;
      expiresIn: StringValue;
      issuer: string;
      audience: string;
    };
    // DEPRECATED
    secret: string;
    issuer: string;
    audience: string;
  };
}

function parseDuration(name: string, value: string): StringValue {
  if (ms(value as StringValue) === undefined) {
    throw new Error(`${name} is invalid.`);
  }

  return value as StringValue;
}

export const authConfig = (): AuthConfig => {
  // cookie
  const secure = toBoolean(getEnv('COOKIE_SECURE'));

  const accessTokenExpiresInRaw = getEnv('JWT_ACCESS_TOKEN_EXPIRES_IN');
  const accessTokenExpiresIn = parseDuration(
    'JWT_ACCESS_TOKEN_EXPIRES_IN',
    accessTokenExpiresInRaw,
  );

  const secret = getEnv('JWT_SECRET');
  const issuer = getEnv('JWT_ISSUER');
  const audience = getEnv('JWT_AUDIENCE');

  return {
    cookie: {
      secure,
    },
    jwt: {
      accessToken: {
        secret,
        expiresIn: accessTokenExpiresIn,
        issuer,
        audience,
      },
      // DEPRECATED
      secret,
      issuer,
      audience,
    },
  };
};
