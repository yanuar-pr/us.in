import ms from 'ms';
import type { StringValue } from 'ms';
import { toBoolean } from 'src/common/config/config.helper';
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

  return {
    cookie: {
      secure,
    },
    jwt: {
      accessToken: {
        expiresIn: accessTokenExpiresIn,
      },
      secret,
    },
  };
};
