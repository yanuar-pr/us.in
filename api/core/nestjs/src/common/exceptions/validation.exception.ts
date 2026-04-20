import { HttpStatus } from '@nestjs/common';
import { APP_ERROR_CODES } from '../errors/app-error-codes';
import { DomainException } from './domain.exception';

export interface ValidationErrorItem {
  field: string;
  errors: string[];
}

export class ValidationException extends DomainException {
  constructor(details: ValidationErrorItem[]) {
    super(APP_ERROR_CODES.VALIDATION_ERROR, 'Validation failed', HttpStatus.BAD_REQUEST, details);
  }
}
