export interface DbErrorLike {
  code?: string;
  constraint?: string;
}

export function isDbErrorLike(err: unknown): err is DbErrorLike {
  return typeof err === 'object' && err !== null && 'code' in err;
}
