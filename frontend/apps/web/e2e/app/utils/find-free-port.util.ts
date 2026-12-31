import { once } from 'node:events';
import { createServer } from 'node:net';

/** Lets the system choose a port that nobody listens on. */
export const findFreePort = async (): Promise<string> => {
  const server = createServer().listen(0, '127.0.0.1');

  await once(server, 'listening');

  const address = server.address();

  server.close();
  await once(server, 'close');

  if (address === null || typeof address === 'string') throw new Error('The system gave no port');

  return String(address.port);
};
