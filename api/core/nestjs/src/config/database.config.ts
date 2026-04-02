import { toNumber } from '../common/config/config.helper';
import { getEnv } from '../common/env/env.helper';

export type SupportedDbType = 'mysql' | 'postgres';

export interface DatabaseConfig {
  db: {
    type: SupportedDbType;
    host: string;
    port: number;
    username: string;
    password: string;
    name: string;
  };
}

export const databaseConfig = (): DatabaseConfig => {
  return {
    db: {
      type: resolveDbType(getEnv('DB_TYPE')),
      host: getEnv('DB_HOST'),
      port: toNumber('DB_PORT', getEnv('DB_PORT')),
      username: getEnv('DB_USERNAME'),
      password: getEnv('DB_PASSWORD'),
      name: getEnv('DB_NAME'),
    },
  };
};

function resolveDbType(type?: string): SupportedDbType {
  if (type === 'postgres') return 'postgres';
  return 'mysql';
}
