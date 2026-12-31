import { Writable } from 'node:stream';

import * as z from 'zod';

import type { LogLevel } from '../../logger/common/logger.type.ts';
import { createLoggerOptions } from '../../logger/utils/logger-options.util.ts';
import type { LogCapture, LogLine } from '../common/log-capture.type.ts';

const LINE_SCHEMA = z.record(z.string(), z.unknown());

/** A log target in memory. `lines()` parses each line, so a line that is not valid JSON fails the test. */
export const captureLogs = (level: LogLevel = 'info'): LogCapture => {
  const texts: string[] = [];
  const write = (chunk: Buffer, _encoding: string, done: () => void): void => {
    texts.push(chunk.toString());
    done();
  };
  const stream = new Writable({ write });
  const options = createLoggerOptions({ level, service: 'Test' });
  const logger = { ...options, stream };
  const parseLine = (text: string): LogLine => {
    const line: LogLine = LINE_SCHEMA.parse(JSON.parse(text));

    return line;
  };
  const lines = (): LogLine[] => texts.map(parseLine);
  const wideEvents = (): LogLine[] => lines().filter((line) => line['msg'] === 'Request');
  const capture: LogCapture = { logger, stream, texts, lines, wideEvents };

  return capture;
};
