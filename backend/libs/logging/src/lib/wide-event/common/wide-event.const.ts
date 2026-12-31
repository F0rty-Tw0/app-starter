import { LOGGER_KEYS } from '../../logger/common/logger.const.ts';

export const SLOW_REQUEST_MS = 1000;

/** A field that the app adds cannot have one of these names. */
export const WIDE_EVENT_KEYS = [
  ...LOGGER_KEYS,
  'version',
  'method',
  'path',
  'route',
  'statusCode',
  'durationMs',
  'outcome',
  'userAgent',
  'error',
  'operations'
];
