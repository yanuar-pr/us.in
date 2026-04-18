import { MissingEnvException } from '../exceptions/env.exception';
import { EnvKey } from './env.types';

export function getEnv(name: EnvKey): string {
  const value = process.env[name];

  if (!value) {
    // throw new Error(`${name} is not configured.`);
    throw new MissingEnvException(name);
  }

  return value;
}
