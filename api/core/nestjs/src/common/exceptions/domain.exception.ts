import { HttpStatus } from '@nestjs/common';
import { AppException } from './app.exception';
import { ErrorCode } from '../errors/app-error-codes';

export abstract class DomainException extends AppException {
  constructor(
    code: ErrorCode,
    message: string,
    status: HttpStatus = HttpStatus.BAD_REQUEST, // default for business errors
    details?: unknown,
  ) {
    super(code, message, status, details);
  }
}
