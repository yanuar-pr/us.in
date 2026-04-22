import { Module } from '@nestjs/common';
import { DatabaseErrorMapper } from './database-error.mapper';

@Module({
  providers: [DatabaseErrorMapper],
  exports: [DatabaseErrorMapper],
})
export class DatabaseModule {}
