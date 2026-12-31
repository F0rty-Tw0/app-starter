import type { Writable } from 'node:stream';

import type { LoggerOptions } from 'pino';

export type LogLine = Readonly<Record<string, unknown>>;

type LogTarget = {
  readonly stream: Writable;
};

export type LogCapture = {
  /** For Fastify's `logger`. */
  readonly logger: LoggerOptions & LogTarget;
  readonly stream: Writable;
  readonly texts: string[];
  readonly lines: () => LogLine[];
  /** Only the wide events, without lines such as `Server listening`. */
  readonly wideEvents: () => LogLine[];
};
