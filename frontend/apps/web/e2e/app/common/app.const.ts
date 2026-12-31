import { join } from 'node:path';

/** What the server of the last run wrote. It lies in the ignored folder `tmp` of the repo root. */
export const SERVER_LOG_FILE = join(import.meta.dirname, '../../../../../../tmp/e2e/server.log');
