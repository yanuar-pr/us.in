import { DB_ERROR_CODES } from './database-error-codes';
import { isDbErrorLike } from './type-guards';

export type NormalizedDbError =
  | { type: 'UNIQUE_VIOLATION'; constraint?: string }
  | { type: 'FOREIGN_KEY_VIOLATION' }
  | { type: 'NOT_NULL_VIOLATION' }
  | { type: 'DEADLOCK' }
  | { type: 'LOCK_TIMEOUT' }
  | { type: 'CONNECTION' }
  | { type: 'UNKNOWN'; raw?: unknown };

export class DatabaseErrorMapper {
  map(err: unknown): NormalizedDbError {
    if (!isDbErrorLike(err)) {
      return { type: 'UNKNOWN', raw: err };
    }

    // PostgreSQL
    if (err?.code === DB_ERROR_CODES.POSTGRES.UNIQUE_VIOLATION) {
      return { type: 'UNIQUE_VIOLATION', constraint: err.constraint };
    }

    if (err?.code === DB_ERROR_CODES.POSTGRES.FOREIGN_KEY_VIOLATION) {
      return { type: 'FOREIGN_KEY_VIOLATION' };
    }

    if (err?.code === DB_ERROR_CODES.POSTGRES.NOT_NULL_VIOLATION) {
      return { type: 'NOT_NULL_VIOLATION' };
    }

    if (err?.code === DB_ERROR_CODES.POSTGRES.DEADLOCK) {
      return { type: 'DEADLOCK' };
    }

    // MySQL
    if (err?.code === DB_ERROR_CODES.MYSQL.DUP_ENTRY) {
      return { type: 'UNIQUE_VIOLATION' };
    }

    if (err?.code === DB_ERROR_CODES.MYSQL.FK_VIOLATION) {
      return { type: 'FOREIGN_KEY_VIOLATION' };
    }

    if (err?.code === DB_ERROR_CODES.MYSQL.NOT_NULL) {
      return { type: 'NOT_NULL_VIOLATION' };
    }

    if (err?.code === DB_ERROR_CODES.MYSQL.DEADLOCK) {
      return { type: 'DEADLOCK' };
    }

    if (err?.code === DB_ERROR_CODES.MYSQL.LOCK_TIMEOUT) {
      return { type: 'LOCK_TIMEOUT' };
    }

    return { type: 'UNKNOWN' };
  }
}
