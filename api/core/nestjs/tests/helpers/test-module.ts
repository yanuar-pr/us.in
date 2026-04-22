import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';
import { APP_FILTER } from '@nestjs/core';
import { ApiExceptionFilter } from '../../src/common/filters/api-exception.filter';

export async function createTestModule(): Promise<TestingModule> {
  return Test.createTestingModule({
    imports: [AppModule],
    providers: [
      {
        provide: APP_FILTER,
        useClass: ApiExceptionFilter,
      },
    ],
  }).compile();
}

export async function shutdownTestModule(moduleRef?: TestingModule) {
  if (moduleRef) {
    await moduleRef.close();
  }
}
