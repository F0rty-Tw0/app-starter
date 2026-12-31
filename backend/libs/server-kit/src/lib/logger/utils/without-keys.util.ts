import type { LogFields } from '../common/logger.type.ts';

export const withoutKeys = (fields: LogFields, keys: string[]): LogFields => {
  const entries = Object.entries(fields);
  const kept = entries.filter(([key]) => !keys.includes(key));

  return Object.fromEntries(kept);
};
