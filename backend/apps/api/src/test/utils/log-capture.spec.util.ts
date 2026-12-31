import { Writable } from 'node:stream';

import { createLoggerOptions } from '@app/server-kit';
import { APP_NAME } from '@app/shared-common';
import * as z from 'zod';

import type { LogCapture, LogLine } from '../common/log-capture.type.ts';

const LINE_SCHEMA = z.record(z.string(), z.unknown());

const parseLine = (text: string): LogLine => LINE_SCHEMA.parse(JSON.parse(text));

/** A log target in memory. `lines()` parses each line, so a line that is not valid JSON fails the test. */
export const captureLogs = (): LogCapture => {
  const texts: string[] = [];
  const write = (chunk: Buffer, _encoding: string, done: () => void): void => {
    texts.push(chunk.toString());
    done();
  };
  const stream = new Writable({ write });
  const options = createLoggerOptions({ level: 'info', service: APP_NAME });
  const logger = { ...options, stream };
  const lines = (): LogLine[] => texts.map(parseLine);
  const capture: LogCapture = { logger, lines };

  return capture;
};
