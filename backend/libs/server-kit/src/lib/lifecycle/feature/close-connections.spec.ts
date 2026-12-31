import fastify from 'fastify';

import { closeConnectionsWhenStopping } from './close-connections.ts';

describe('FEATURE: close connections when stopping', () => {
  describe('GIVEN a request that runs when the stop begins', () => {
    it('WHEN it is answered THEN the answer ends the connection and the app closes', async () => {
      const app = fastify({ return503OnClosing: false });
      const reached = Promise.withResolvers<undefined>();
      const release = Promise.withResolvers<string>();

      closeConnectionsWhenStopping(app);
      app.addHook('preClose', (done) => {
        release.resolve('done');
        done();
      });
      app.get('/slow', async () => {
        reached.resolve(undefined);

        return release.promise;
      });
      const url = await app.listen({ host: '127.0.0.1', port: 0 });
      const answer = fetch(`${url}/slow`);

      await reached.promise;
      await app.close();
      const response = await answer;

      expect(response.headers.get('connection')).toBe('close');
      expect(await response.text()).toBe('done');
    });
  });

  describe('GIVEN an app that runs', () => {
    it('WHEN a request is answered THEN the connection stays open', async () => {
      const app = fastify();

      closeConnectionsWhenStopping(app);
      app.get('/fast', () => 'done');
      const url = await app.listen({ host: '127.0.0.1', port: 0 });

      const response = await fetch(`${url}/fast`);

      expect(response.headers.get('connection')).toBe('keep-alive');

      await app.close();
    });
  });
});
