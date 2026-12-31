import { readdir, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';

import type { APIRequestContext, APIResponse } from '@playwright/test';
import { expect } from '@playwright/test';

import { PUBLIC_ROOT, WEB_ROOT } from './common/app.const.ts';

const PAGE_FILE = 'index.html';

/** Fonts and pictures are compressed already. */
const TEXT_FILE = /\.(?:css|js)$/;

/** The server sends smaller files as they are. */
const COMPRESSED_FROM_BYTES = 1024;

const listFiles = async (folder: string): Promise<string[]> => {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile());

  return files.map((file) => relative(folder, join(file.parentPath, file.name)));
};

/** The files that the web build names itself. It puts a hash into each of these names. */
const listBuiltFiles = async (): Promise<string[]> => {
  const files = await listFiles(WEB_ROOT);
  const publicFiles = await listFiles(PUBLIC_ROOT);

  return files.filter((file) => file !== PAGE_FILE && !publicFiles.includes(file));
};

const isLongText = async (file: string): Promise<boolean> => {
  const { size } = await stat(join(WEB_ROOT, file));

  return TEXT_FILE.test(file) && size >= COMPRESSED_FROM_BYTES;
};

/** Asks the server for the files of the real web build. */
export class WebFiles {
  private readonly request: APIRequestContext;

  public constructor(request: APIRequestContext) {
    this.request = request;
  }

  public async expectBuiltFilesToBeKept(): Promise<void> {
    const files = await listBuiltFiles();

    expect(files, 'files of the web build').not.toEqual([]);

    for (const file of files) await this.expectHeader(file, 'cache-control', 'public, max-age=31536000, immutable');
  }

  public async expectPageToBeCheckedEachTime(): Promise<void> {
    await this.expectHeader(PAGE_FILE, 'cache-control', 'no-cache');
  }

  public async expectLongTextsToBeCompressed(): Promise<void> {
    const files = await listBuiltFiles();

    for (const file of files) {
      const isLong = await isLongText(file);

      if (isLong) await this.expectHeader(file, 'content-encoding', 'gzip');
    }
  }

  private async expectHeader(file: string, name: string, value: string): Promise<void> {
    const response = await this.ask(file);
    const headers = response.headers();

    expect(response.status(), file).toBe(200);
    expect(headers[name], `${name} of ${file}`).toBe(value);
  }

  private async ask(file: string): Promise<APIResponse> {
    const headers = { 'accept-encoding': 'gzip, deflate, br, zstd' };

    return this.request.get(`/${file}`, { headers });
  }
}
