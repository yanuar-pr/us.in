import { HttpStatus } from '@nestjs/common';
import { DomainException } from '../../../common/exceptions/domain.exception';
import { APP_ERROR_CODES } from '../../../common/errors/app-error-codes';
import { AUTH_ERROR_MESSAGES } from '../constants/auth-error-messages';

export class InvalidCredentialsException extends DomainException {
  constructor() {
    super(
      APP_ERROR_CODES.INVALID_CREDENTIALS,
      AUTH_ERROR_MESSAGES.INVALID_CREDENTIALS,
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class TokenExpiredException extends DomainException {
  constructor() {
    super(
      APP_ERROR_CODES.TOKEN_EXPIRED,
      AUTH_ERROR_MESSAGES.TOKEN_EXPIRED,
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class UnauthorizedException extends DomainException {
  constructor() {
    super(APP_ERROR_CODES.UNAUTHORIZED, AUTH_ERROR_MESSAGES.UNAUTHORIZED, HttpStatus.UNAUTHORIZED);
  }
}
