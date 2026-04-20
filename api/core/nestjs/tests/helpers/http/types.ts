import type { ErrorCode } from '../../../src/common/errors/error-codes';

export interface ApiErrorBody {
  code: ErrorCode;
  message: string;
  details?: unknown;
}
