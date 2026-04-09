import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { createTestModule } from './test-module';
import { TestingModule } from '@nestjs/testing';

export async function createTestApp(moduleRef?: TestingModule): Promise<INestApplication> {
  const module = moduleRef ?? (await createTestModule());

  const app = module.createNestApplication();
  await app.init();

  return app;
}

export async function shutdownTestApp(app?: INestApplication): Promise<void> {
  if (!app) {
    return;
  }

  const dataSource = app.get(DataSource);

  if (dataSource.isInitialized) {
    await dataSource.destroy();
  }

  await app.close();
}
