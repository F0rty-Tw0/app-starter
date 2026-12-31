import type { BrowserLog } from '@app/shared-common';

import { sendBrowserLog } from './browser-log.api.ts';

const LINE: BrowserLog = { level: 'error', message: 'Broken', path: '/en' };

describe('FEATURE: browser log api', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('GIVEN a server that answers', () => {
    it('WHEN a line is sent THEN it goes to the log address and outlives the page', async () => {
      const fetchSpy = vi.fn().mockResolvedValue(new Response());
      const headers = { 'content-type': 'application/json' };
      const body = '{"level":"error","message":"Broken","path":"/en"}';

      vi.stubGlobal('fetch', fetchSpy);

      await sendBrowserLog(LINE);

      expect(fetchSpy).toHaveBeenCalledExactlyOnceWith('/api/logs', { method: 'POST', keepalive: true, headers, body });
    });
  });

  describe('GIVEN a server that cannot be reached', () => {
    it('WHEN a line is sent THEN the failure is dropped in silence', async () => {
      const fetchSpy = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));

      vi.stubGlobal('fetch', fetchSpy);

      const sending = sendBrowserLog(LINE);

      await expect(sending).resolves.toBeUndefined();
    });
  });
});
