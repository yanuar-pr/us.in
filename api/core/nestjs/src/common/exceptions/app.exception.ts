import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../errors/app-error-codes';

export abstract class AppException extends HttpException {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    status: HttpStatus,
    public readonly details?: unknown,
  ) {
    super({ code, message, details }, status);
  }
}
