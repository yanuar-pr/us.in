import { InvalidConfigException } from '../exceptions/config.exception';

export function toBoolean(value: string): boolean {
  return value === 'true';
}

export function toNumber(name: string, value: string): number {
  const num = Number(value);

  if (Number.isNaN(num)) {
    // throw new Error(`${name} must be a valid number.`);
    throw new InvalidConfigException(name, value);
  }

  return num;
}
