import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { DatabaseErrorMapper, NormalizedDbError } from './database-error.mapper';
import { DatabaseException } from '../../exceptions/database.exception';

@Injectable()
export class TransactionManager {
  constructor(
    private readonly dataSource: DataSource,
    private readonly dbErrorMapper: DatabaseErrorMapper,
  ) {}

  async run<T>(fn: (manager: EntityManager) => Promise<T>): Promise<T> {
    try {
      return await this.dataSource.transaction(async (manager) => {
        return await fn(manager);
      });
    } catch (err) {
      const normalized = this.dbErrorMapper.map(err);

      throw this.toDatabaseException(normalized);
    }
  }

  private toDatabaseException(err: NormalizedDbError): DatabaseException {
    switch (err.type) {
      case 'UNIQUE_VIOLATION':
        return new DatabaseException('Unique constraint violated', err);

      case 'FOREIGN_KEY_VIOLATION':
        return new DatabaseException('Foreign key constraint violated', err);

      case 'NOT_NULL_VIOLATION':
        return new DatabaseException('Missing required field', err);

      case 'DEADLOCK':
      case 'LOCK_TIMEOUT':
        return new DatabaseException('Database concurrency issue', {
          ...err,
          retryable: true,
        });

      default:
        return new DatabaseException(undefined, err);
    }
  }
}
