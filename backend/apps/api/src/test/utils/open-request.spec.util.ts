import { once } from 'node:events';
import type { ClientRequest } from 'node:http';
import { request } from 'node:http';

/** Sends a `POST` without its body. It ends when the server has the head and waits for the rest. */
export const openRequest = async (url: string, bodyLength: number): Promise<ClientRequest> => {
  const headers = { 'content-length': bodyLength, 'content-type': 'application/json', expect: '100-continue' };
  const openedRequest = request(url, { method: 'POST', headers });

  openedRequest.flushHeaders();
  await once(openedRequest, 'continue');

  return openedRequest;
};
