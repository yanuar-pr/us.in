import type { ErrorCode } from '../../../src/common/errors/app-error-codes';

export interface ApiErrorBody {
  code: ErrorCode;
  message: string;
  details?: unknown;
}
