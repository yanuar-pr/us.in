import { DataSource } from 'typeorm';
import { TestingModule } from '@nestjs/testing';
import { createTestingModule, shutdownTestingModule } from '../testing/testing-module';
import { cleanupTestRecords, initializeTestRecords } from '../context/test-records';

let moduleRef: TestingModule | undefined;

export interface IntegrationModuleContext {
  moduleRef: TestingModule;
}

export async function createIntegrationModule(): Promise<IntegrationModuleContext> {
  moduleRef = await createTestingModule();

  initializeTestRecords();

  return { moduleRef };
}

export async function cleanupIntegrationModule(): Promise<void> {
  if (!moduleRef) {
    return;
  }

  const dataSource = moduleRef.get(DataSource);

  await cleanupTestRecords(dataSource);
}

export async function shutdownIntegrationModule(): Promise<void> {
  await shutdownTestingModule(moduleRef);
  moduleRef = undefined;
}
