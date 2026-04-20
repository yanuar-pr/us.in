import type { AppErrorCode } from '../../../src/common/errors/app-error-codes';

export interface ApiErrorBody {
  code: AppErrorCode;
  message: string;
  details?: unknown;
}
