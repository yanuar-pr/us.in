import { InfrastructureException } from '../../exceptions/infrastructure.exception';
import { ERROR_CODES } from '../../errors/app-error-codes';

export class UnsupportedHashFormatException extends InfrastructureException {
  constructor(hash: string) {
    super(ERROR_CODES.INTERNAL_SERVER_ERROR, 'Unsupported password hash format', undefined, {
      hash,
    });
  }
}
