import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { createTestModule } from './test-module';

export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await createTestModule();

  const app = moduleRef.createNestApplication();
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
