import { API_PREFIX, API_ROUTES } from '@app/shared-common';
import type { BrowserLog } from '@app/shared-common';

const LOG_ADDRESS = `${API_PREFIX}${API_ROUTES.logs}`;
const HEADERS = { 'content-type': 'application/json' };

/** Uses `fetch`, because `keepalive` lets the request finish after the visitor has left the page. */
export const sendBrowserLog = async (line: BrowserLog): Promise<void> => {
  const body = JSON.stringify(line);

  try {
    await fetch(LOG_ADDRESS, { method: 'POST', keepalive: true, headers: HEADERS, body });
  } catch {
    // Dropped in silence: a line about a line that did not arrive would fail too.
  }
};
