import { once } from 'node:events';

import { APP_NAME } from '@app/shared-common';

import type { ServerProcess } from './test/common/server-process.type.ts';
import { openRequest } from './test/utils/open-request.spec.util.ts';
import { startServerProcess } from './test/utils/server-process.spec.util.ts';

const SETTINGS = { PORT: '0', DATABASE_PATH: ':memory:' };

const CRASH_SCRIPT = "process.on('SIGUSR2', () => { throw new Error('the reason'); })";

const CRASH_ON_SIGNAL = `--import=data:text/javascript,${encodeURIComponent(CRASH_SCRIPT)}`;

const ADDRESS = /http:\/\/[\d.]+:\d+/;

const CONNECTION_REFUSED = { code: 'ECONNREFUSED' };

describe('FEATURE: server process', () => {
  let server: ServerProcess;

  afterEach(() => {
    server.child.kill('SIGKILL');
  });

  const readAddress = async (): Promise<string> => {
    return vi.waitFor(
      () => {
        const [address] = ADDRESS.exec(server.output()) ?? [];

        if (address === undefined) throw new Error('The server does not listen yet');

        return address;
      },
      { timeout: 4000 }
    );
  };

  const waitUntilRefused = async (address: string): Promise<void> => {
    await vi.waitFor(
      async () => {
        await expect(fetch(`${address}/health`)).rejects.toMatchObject({ cause: CONNECTION_REFUSED });
      },
      { timeout: 4000 }
    );
  };

  describe('GIVEN a request that is still arriving', () => {
    it.each(['SIGTERM', 'SIGINT'] as const)('WHEN %s arrives twice THEN the server stops with exit code 0', async (signal) => {
      // Without the open request the server is gone before the second signal, which then ends Node on its way out.
      const body = JSON.stringify({ level: 'warn', message: 'A slow request', path: '/' });

      server = startServerProcess(SETTINGS);
      const address = await readAddress();
      const openedRequest = await openRequest(`${address}/api/logs`, body.length);

      server.child.kill(signal);
      // Linux merges equal signals that are still pending, so the second one waits until the first one was handled.
      await waitUntilRefused(address);
      server.child.kill(signal);
      openedRequest.end(body);
      const answer: unknown[] = await once(openedRequest, 'response');
      const exitCode = await server.exitCode;

      expect(answer).toMatchObject([{ statusCode: 204 }]);
      expect(exitCode).toBe(0);
    });
  });

  describe('GIVEN a server that listens', () => {
    it('WHEN it crashes THEN its last line has the reason and the exit code is not 0', async () => {
      server = startServerProcess({ ...SETTINGS, NODE_OPTIONS: CRASH_ON_SIGNAL });
      await readAddress();

      server.child.kill('SIGUSR2');
      const exitCode = await server.exitCode;
      const lines = server.output().trim().split('\n');

      const error = { type: 'Error', message: 'the reason' };

      expect(exitCode).toBe(1);
      expect(JSON.parse(lines.at(-1) ?? '')).toMatchObject({ level: 'error', msg: 'The server crashed', service: APP_NAME, error });
    });
  });

  describe('GIVEN several wrong settings', () => {
    it('WHEN the server starts THEN it ends with exit code 1 and one line that names them without a value', async () => {
      server = startServerProcess({ PORT: 'secret' });

      const exitCode = await server.exitCode;
      const lines = server.output().trim().split('\n');

      expect(exitCode).toBe(1);
      expect(lines).toHaveLength(1);
      expect(lines[0]).toContain('PORT (wrong), DATABASE_PATH (missing)');
      expect(lines[0]).not.toContain('secret');
    });

    it('WHEN the server starts THEN the line names the app', async () => {
      server = startServerProcess({ PORT: 'secret' });

      await server.exitCode;

      expect(JSON.parse(server.output())).toMatchObject({ level: 'error', service: APP_NAME });
    });
  });

  describe('GIVEN a port that is taken', () => {
    let first: ServerProcess;

    afterEach(() => {
      first.child.kill('SIGKILL');
    });

    it('WHEN a second server starts THEN it ends with exit code 1 and a line with the reason', async () => {
      server = startServerProcess(SETTINGS);
      const { port } = new URL(await readAddress());

      first = server;
      server = startServerProcess({ ...SETTINGS, PORT: port });
      const exitCode = await server.exitCode;

      expect(exitCode).toBe(1);
      expect(server.output()).toContain('EADDRINUSE');
    });
  });
});
