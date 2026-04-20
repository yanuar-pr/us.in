import { InfrastructureException } from './infrastructure.exception';
import { APP_ERROR_CODES } from '../errors/app-error-codes';

export class InvalidConfigException extends InfrastructureException {
  constructor(name: string, value?: unknown) {
    super(APP_ERROR_CODES.INTERNAL_SERVER_ERROR, `Invalid configuration: ${name}`, undefined, {
      value,
    });
  }
}
