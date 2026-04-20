import { InfrastructureException } from './infrastructure.exception';
import { ERROR_CODES } from '../errors/app-error-codes';

export class MissingEnvException extends InfrastructureException {
  constructor(name: string) {
    super(ERROR_CODES.INTERNAL_SERVER_ERROR, `Missing environment variable: ${name}`);
  }
}
