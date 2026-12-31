import { join } from 'node:path';

/** What the server of the last run wrote. It lies in the ignored folder `tmp` of the repo root. */
export const SERVER_LOG_FILE = join(import.meta.dirname, '../../../../../../tmp/e2e/server.log');

/** The web build that the server sends. */
export const WEB_ROOT = join(import.meta.dirname, '../../../../../../dist/frontend/apps/web/browser');

/** The build copies these files under the names they have here. */
export const PUBLIC_ROOT = join(import.meta.dirname, '../../../public');
