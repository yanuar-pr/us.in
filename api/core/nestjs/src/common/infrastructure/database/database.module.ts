import { Module } from '@nestjs/common';
import { DatabaseErrorMapper } from './database-error.mapper';
import { TransactionManager } from './transaction.manager';

@Module({
  providers: [DatabaseErrorMapper, TransactionManager],
  exports: [DatabaseErrorMapper, TransactionManager],
})
export class DatabaseModule {}
