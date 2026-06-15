import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../../src/app.module';

export async function createTestingModule(): Promise<TestingModule> {
  return Test.createTestingModule({
    imports: [AppModule],
  }).compile();
}

export async function shutdownTestingModule(moduleRef?: TestingModule) {
  if (moduleRef) {
    await moduleRef.close();
  }
}
