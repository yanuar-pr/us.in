import { InfrastructureException } from './infrastructure.exception';
import { APP_ERROR_CODES } from '../errors/app-error-codes';

export class DatabaseException extends InfrastructureException {
  constructor(message = 'Database operation failed', details?: unknown) {
    super(APP_ERROR_CODES.INTERNAL_SERVER_ERROR, message, undefined, details);
  }
}
