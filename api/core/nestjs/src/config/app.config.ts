import { getEnv } from '../common/env/env.helper';
import { toNumber } from '../common/config/config.helper';

export interface AppConfig {
  port: number;
}

export const appConfig = (): AppConfig => {
  return {
    port: toNumber('APP_PORT', getEnv('APP_PORT')),
  };
};
