import { DataSource, EntityTarget, In, ObjectLiteral } from 'typeorm';

type DeleteTestRecordsParams<TEntity extends ObjectLiteral> = {
  dataSource: DataSource;
  entity: EntityTarget<TEntity>;
  field: keyof TEntity;
  values: string[];
};

export async function deleteTestRecords<TEntity extends ObjectLiteral>({
  dataSource,
  entity,
  field,
  values,
}: DeleteTestRecordsParams<TEntity>): Promise<void> {
  if (values.length === 0) {
    return;
  }

  const repository = dataSource.getRepository(entity);

  await repository.delete({
    [field]: In(values),
  } as Partial<TEntity>);

  values.length = 0;
}
