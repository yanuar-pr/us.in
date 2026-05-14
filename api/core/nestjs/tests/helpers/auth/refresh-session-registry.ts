import { DataSource } from 'typeorm';
import { RefreshSessionEntity } from '../../../src/modules/auth/entities/refresh-session.entity';
import { deleteTestRecords } from '../database/delete-test-records';

const createdRefreshSessionJtis: string[] = [];

export function registerRefreshSession(jti: string): void {
  createdRefreshSessionJtis.push(jti);
}

export async function deleteRefreshSessions(dataSource: DataSource): Promise<void> {
  await deleteTestRecords({
    dataSource,
    entity: RefreshSessionEntity,
    field: 'jti',
    values: createdRefreshSessionJtis,
  });
}
