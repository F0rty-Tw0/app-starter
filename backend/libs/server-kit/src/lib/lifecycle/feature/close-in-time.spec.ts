import fastify from 'fastify';
import type { FastifyInstance } from 'fastify';

import type { LogCapture } from '../../test/common/log-capture.type.ts';
import { captureLogs } from '../../test/utils/log-capture.spec.util.ts';
import { wideEventPlugin } from '../../wide-event/feature/wide-event.plugin.ts';
import { closeConnectionsWhenStopping } from './close-connections.ts';
import { closeInTime } from './close-in-time.ts';

const countTimers = (): number => {
  const resources = process.getActiveResourcesInfo();

  return resources.filter((name) => name === 'Timeout').length;
};

describe('FEATURE: close in time', () => {
  let logs: LogCapture;
  let app: FastifyInstance;

  beforeEach(async () => {
    logs = captureLogs('warn');

    app = fastify({ logger: logs.logger });
    await app.register(wideEventPlugin);
    closeConnectionsWhenStopping(app);
  });

  describe('GIVEN a request that never gets its answer', () => {
    it('WHEN the deadline passes THEN the connection is cut, a line warns, and the app is closed', async () => {
      const reached = Promise.withResolvers<undefined>();

      app.get('/hang', async () => {
        reached.resolve(undefined);

        return new Promise<string>(() => undefined);
      });
      const url = await app.listen({ host: '127.0.0.1', port: 0 });
      const answer = fetch(`${url}/hang`).then(
        () => 'answered',
        () => 'cut'
      );

      await reached.promise;
      await closeInTime(app, 100);

      const lines = logs.lines();

      expect(await answer).toBe('cut');
      expect(lines).toMatchObject([
        { level: 'warn', deadlineMs: 100 },
        { level: 'warn', path: '/hang', outcome: 'aborted' }
      ]);
    });
  });

  describe('GIVEN an app without open requests', () => {
    it('WHEN it closes before the deadline THEN nothing warns and nothing keeps the process alive', async () => {
      await app.listen({ host: '127.0.0.1', port: 0 });
      const timersBefore = countTimers();

      await closeInTime(app, 60_000);

      expect(logs.texts).toStrictEqual([]);
      expect(countTimers()).toBe(timersBefore);
    });
  });
});
