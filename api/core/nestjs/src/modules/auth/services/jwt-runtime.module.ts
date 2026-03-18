import { Module } from '@nestjs/common';
import { JwtRuntimeService } from './jwt-runtime.service';

@Module({
  providers: [JwtRuntimeService],
  exports: [JwtRuntimeService],
})
export class JwtRuntimeModule {}
