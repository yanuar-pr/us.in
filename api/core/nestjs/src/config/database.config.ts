export type SupportedDbType = 'mysql' | 'postgres';

export function resolveDbType(type?: string): SupportedDbType {
  if (type === 'postgres') return 'postgres';
  return 'mysql';
}
