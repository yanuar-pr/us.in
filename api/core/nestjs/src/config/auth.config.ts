import ms from 'ms';
import type { StringValue } from 'ms';
import { toBoolean } from '../common/config/config.helper';
import { getEnv } from '../common/env/env.helper';

export interface AuthConfig {
  cookie: {
    secure: boolean;
  };
  jwt: {
    access: {
      secret: string;
      expiresIn: StringValue;
      issuer: string;
      audience: string;
    };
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

  const accessExpiresInRaw = getEnv('JWT_ACCESS_EXPIRES_IN');
  const accessExpiresIn = parseDuration('JWT_ACCESS_EXPIRES_IN', accessExpiresInRaw);

  const accessSecret = getEnv('JWT_ACCESS_SECRET');
  const accessIssuer = getEnv('JWT_ACCESS_ISSUER');
  const accessAudience = getEnv('JWT_ACCESS_AUDIENCE');

  return {
    cookie: {
      secure,
    },
    jwt: {
      access: {
        secret: accessSecret,
        expiresIn: accessExpiresIn,
        issuer: accessIssuer,
        audience: accessAudience,
      },
    },
  };
};
