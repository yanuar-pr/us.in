import { DataSource } from 'typeorm';
import { deleteTestRecords } from '../database/delete-test-records';
import { RefreshSessionEntity } from '../../../src/modules/auth/entities/refresh-session.entity';

let testRecords: TestRecords | undefined;

export interface TestRecords {
  refreshSessionJtis: Set<string>;
}

export function initializeTestRecords() {
  if (testRecords) {
    throw new Error('Test records already initialized');
  }

  testRecords = {
    refreshSessionJtis: new Set<string>(),
  };
}

function getTestRecords(): TestRecords {
  if (!testRecords) {
    throw new Error('Test records not initialized');
  }

  return testRecords;
}

// Register Helper

export function addRefreshSessionJti(jti: string): void {
  getTestRecords().refreshSessionJtis.add(jti);
}

// Cleanup

export async function cleanupTestRecords(dataSource: DataSource): Promise<void> {
  const records = getTestRecords();

  await deleteTestRecords({
    dataSource,
    entity: RefreshSessionEntity,
    field: 'jti',
    values: [...records.refreshSessionJtis],
  });

  records.refreshSessionJtis.clear();
}
