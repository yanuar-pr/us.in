import cookieParser from 'cookie-parser';
import { Server } from 'http';
import { DataSource } from 'typeorm';
import { INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { createTestingModule } from '../testing/testing-module';
import { ApiResponseInterceptor } from '../../../src/common/interceptors/api-response.interceptor';
import { cleanupTestRecords, initializeTestRecords } from '../context/test-records';

let app: INestApplication | undefined;

export interface E2eAppContext {
  moduleRef: TestingModule;
  httpServer: Server;
}

export async function createE2eApp(): Promise<E2eAppContext> {
  const moduleRef = await createTestingModule();

  app = moduleRef.createNestApplication();
  app.use(cookieParser());

  app.useGlobalInterceptors(new ApiResponseInterceptor());

  await app.init();
  initializeTestRecords();

  const httpServer = app.getHttpServer() as Server;

  return { moduleRef, httpServer };
}

export async function cleanupE2eApp(): Promise<void> {
  if (!app) {
    return;
  }

  const dataSource = app.get(DataSource);
  await cleanupTestRecords(dataSource);
}

export async function shutdownE2eApp(): Promise<void> {
  if (!app) {
    return;
  }

  await app.close();
  app = undefined;
}
