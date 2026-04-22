import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { ApiErrorResponse } from '../responses/api-error-response.interface';
import { AppException } from '../exceptions/app.exception';
import { HTTP_ERROR_CODES } from '../errors/http-error-codes';
import { DatabaseErrorMapper } from '../infrastructure/database/database-error.mapper';
import { QueryFailedError } from 'typeorm';
import { DatabaseException } from '../exceptions/database.exception';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  constructor(private readonly dbErrorMapper: DatabaseErrorMapper) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    let normalizedException = exception;

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code: string = HTTP_ERROR_CODES.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let details: unknown = undefined;

    // Handle raw DB errors (READ flow / unexpected)
    if (normalizedException instanceof QueryFailedError) {
      const normalized = this.dbErrorMapper.map(normalizedException);

      normalizedException = new DatabaseException('Database operation failed', normalized);
    }

    // Handle AppException
    if (normalizedException instanceof AppException) {
      status = normalizedException.getStatus();

      const exceptionResponse = normalizedException.getResponse() as Record<string, unknown>;

      code = exceptionResponse['code'] as string;
      message = exceptionResponse['message'] as string;
      details = exceptionResponse['details'];
    }
    // Handle generic HttpException (Nest / validation / passport)
    else if (normalizedException instanceof HttpException) {
      status = normalizedException.getStatus();

      const exceptionResponse = normalizedException.getResponse();

      // Normalize error string
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
        code = this.mapHttpStatusToCode(status);
      }
      // Unknown structure
      else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const res = exceptionResponse as Record<string, unknown>;
        code = this.mapHttpStatusToCode(status);

        // message fallback handling
        if (typeof res['message'] === 'string') {
          message = res['message'];
        } else if (Array.isArray(res['message'])) {
          message = 'Validation failed';
          details = res['message'];
        }

        // attach raw details if useful
        if (details === undefined) {
          details = 'details' in res ? res['details'] : res;
        }
      }
    }

    const errorResponse: ApiErrorResponse = {
      error: {
        code,
        message,
        details,
      },
    };

    response.status(status).json(errorResponse);
  }

  private mapHttpStatusToCode(status: number): string {
    switch (status) {
      case 400:
        return HTTP_ERROR_CODES.BAD_REQUEST;
      case 401:
        return HTTP_ERROR_CODES.UNAUTHORIZED;
      case 403:
        return HTTP_ERROR_CODES.FORBIDDEN;
      case 404:
        return HTTP_ERROR_CODES.NOT_FOUND;
      case 409:
        return HTTP_ERROR_CODES.CONFLICT;
      default:
        return HTTP_ERROR_CODES.INTERNAL_SERVER_ERROR;
    }
  }
}
