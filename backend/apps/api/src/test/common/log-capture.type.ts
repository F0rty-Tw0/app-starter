import type { Writable } from 'node:stream';

import type { FastifyLoggerOptions } from 'fastify';

export type LogLine = Readonly<Record<string, unknown>>;

type LogTarget = {
  readonly stream: Writable;
};

export type LogCapture = {
  /** For the option `logger` of `buildApp`. */
  readonly logger: FastifyLoggerOptions & LogTarget;
  readonly lines: () => LogLine[];
};
