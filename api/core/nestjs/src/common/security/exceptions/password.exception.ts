import { InfrastructureException } from '../../exceptions/infrastructure.exception';
import { APP_ERROR_CODES } from '../../errors/app-error-codes';

export class UnsupportedHashFormatException extends InfrastructureException {
  constructor(hash: string) {
    super(APP_ERROR_CODES.INTERNAL_SERVER_ERROR, 'Unsupported password hash format', undefined, {
      hash,
    });
  }
}
