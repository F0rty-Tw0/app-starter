import { inspect } from 'node:util';

import { stdSerializers } from 'pino';

import type { ErrorFields } from '../common/logger.type.ts';

const errorCode = (error: Error): string | undefined => {
  if (!('code' in error)) return undefined;

  const { code } = error;

  if (typeof code === 'number') return String(code);

  return typeof code === 'string' ? code : undefined;
};

const messageOf = (value: unknown): string => {
  if (typeof value === 'string') return value;

  return inspect(value);
};

/** Describes anything that was thrown. The message and the stack include the causes. */
export const errorFields = (error: unknown): ErrorFields => {
  if (error instanceof Error) {
    const { type, message, stack } = stdSerializers.err(error);
    const code = errorCode(error);
    const fields: ErrorFields = { type, message, code, stack };

    return fields;
  }

  const message = messageOf(error);
  const fields: ErrorFields = { type: typeof error, message };

  return fields;
};
