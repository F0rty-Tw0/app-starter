import { readFile } from 'node:fs/promises';

import { expect } from '@playwright/test';

import { SERVER_LOG_FILE } from '../common/app.const.ts';

const BROWSER_SOURCE = '"source":"browser"';

const countBrowserLines = async (text: string): Promise<number> => {
  const log = await readFile(SERVER_LOG_FILE, 'utf8');
  const lines = log.split('\n').filter((line) => line.includes(BROWSER_SOURCE) && line.includes(text));

  return lines.length;
};

/** Waits until the server log has one line that a page sent with this text. */
export const expectOneBrowserLine = async (text: string): Promise<void> => {
  await expect.poll(async (): Promise<number> => countBrowserLines(text)).toBe(1);
};
