import { TestingModule } from '@nestjs/testing';
import { createTestingModule, shutdownTestingModule } from '../testing/testing-module';

let moduleRef: TestingModule | undefined;

export interface IntegrationModuleContext {
  moduleRef: TestingModule;
}

export async function createIntegrationModule(): Promise<IntegrationModuleContext> {
  moduleRef = await createTestingModule();
  return { moduleRef };
}

export async function shutdownIntegrationModule(): Promise<void> {
  await shutdownTestingModule(moduleRef);
  moduleRef = undefined;
}
