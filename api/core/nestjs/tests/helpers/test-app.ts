import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';
import { DataSource } from 'typeorm';

export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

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
