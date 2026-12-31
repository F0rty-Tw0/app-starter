import type { LoggerOptions } from 'pino';

import type { LoggerSettings } from '../common/logger.type.ts';
import { errorFields } from './error-fields.util.ts';
import { hidePrivateText } from './private-text.util.ts';

const labelLevel = (level: string): object => {
  const field = { level };

  return field;
};

const serializeError = (value: unknown): unknown => {
  if (value instanceof Error) return errorFields(value);

  return value;
};

/** Options for Fastify's `logger`: JSON lines without email addresses and without the headers `authorization` and `cookie`. */
export const createLoggerOptions = ({ level, service }: LoggerSettings): LoggerOptions => {
  const base = { service };
  const formatters = { level: labelLevel };
  const serializers = { error: serializeError };
  const hooks = { streamWrite: hidePrivateText };
  const options: LoggerOptions = { level, base, formatters, serializers, hooks };

  return options;
};
