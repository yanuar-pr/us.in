import { HttpStatus } from '@nestjs/common';
import { AppException } from './app.exception';
import { AppErrorCode } from '../errors/app-error-codes';

export abstract class InfrastructureException extends AppException {
  constructor(
    code: AppErrorCode,
    message: string,
    status: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    details?: unknown,
  ) {
    super(code, message, status, details);
  }
}
