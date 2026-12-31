import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { defineConfig, devices } from '@playwright/test';

import { SERVER_LOG_FILE } from './e2e/app/common/app.const.ts';
import { findFreePort } from './e2e/app/utils/find-free-port.util.ts';

const REPO_ROOT = join(import.meta.dirname, '../../..');

// Playwright reads this file again in every worker process, so the first one passes the port on.
process.env['E2E_PORT'] ??= await findFreePort();

const port = process.env['E2E_PORT'];
const baseURL = `http://127.0.0.1:${port}`;
const isContinuousIntegration = Boolean(process.env['CI']);

mkdirSync(dirname(SERVER_LOG_FILE), { recursive: true });

const env = { HOST: '127.0.0.1', PORT: port, DATABASE_PATH: ':memory:', WEB_ROOT: 'dist/frontend/apps/web/browser' };

const webServer = {
  command: `node dist/backend/apps/api/main.mjs > "${SERVER_LOG_FILE}"`,
  cwd: REPO_ROOT,
  env,
  reuseExistingServer: false,
  timeout: 20_000,
  url: `${baseURL}/health`
};

const chrome = { ...devices['Desktop Chrome'], channel: 'chrome' };

const projects = [{ name: 'chrome', use: chrome }];

export default defineConfig({
  forbidOnly: isContinuousIntegration,
  fullyParallel: true,
  outputDir: 'test-results',
  projects,
  reporter: 'list',
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  use: { baseURL, trace: 'retain-on-failure' },
  webServer
});
