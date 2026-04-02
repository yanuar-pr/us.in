export function toBoolean(value: string): boolean {
  return value === 'true';
}

export function toNumber(name: string, value: string): number {
  const num = Number(value);

  if (Number.isNaN(num)) {
    throw new Error(`${name} must be a valid number.`);
  }

  return num;
}
