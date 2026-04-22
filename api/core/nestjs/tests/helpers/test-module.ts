import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';

export async function createTestModule(): Promise<TestingModule> {
  return Test.createTestingModule({
    imports: [AppModule],
  }).compile();
}

export async function shutdownTestModule(moduleRef?: TestingModule) {
  if (moduleRef) {
    await moduleRef.close();
  }
}
