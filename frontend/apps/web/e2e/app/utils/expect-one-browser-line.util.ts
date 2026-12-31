import { readFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';

import { expect } from '@playwright/test';

import { SERVER_LOG_FILE } from '../common/app.const.ts';

const BROWSER_SOURCE = '"source":"browser"';

/** A second line can come later than the first one. */
const LATE_LINE_MS = 500;

const countBrowserLines = async (text: string): Promise<number> => {
  const log = await readFile(SERVER_LOG_FILE, 'utf8');
  const lines = log.split('\n').filter((line) => line.includes(BROWSER_SOURCE) && line.includes(text));

  return lines.length;
};

/** Waits until the server log has a line that a page sent with this text, and checks that no second one follows soon. */
export const expectOneBrowserLine = async (text: string): Promise<void> => {
  await expect.poll(async (): Promise<number> => countBrowserLines(text)).toBe(1);
  await wait(LATE_LINE_MS);
  const count = await countBrowserLines(text);

  expect(count, 'lines from the browser').toBe(1);
};
