export const DB_LOCK_MODE = {
  PESSIMISTIC_READ: 'pessimistic_read',
  PESSIMISTIC_WRITE: 'pessimistic_write',
} as const;

export type DbLockMode = (typeof DB_LOCK_MODE)[keyof typeof DB_LOCK_MODE];
