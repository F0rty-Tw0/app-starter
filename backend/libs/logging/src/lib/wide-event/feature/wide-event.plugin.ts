import { randomUUID } from 'node:crypto';

import type { FastifyPluginCallback, FastifyReply, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';

import { runWithLogger, useAppLogger } from '../../logger/domain-logic/logger.ts';
import type { RequestFacts, WideEventDraft, WideEventOptions } from '../common/wide-event.type.ts';
import { finishWideEvent, recordError, runWithWideEvent, startWideEvent } from '../domain-logic/wide-event.ts';
import { levelOf } from '../utils/outcome.util.ts';

const writeWideEvent = (draft: WideEventDraft, reply: FastifyReply, version: string | undefined): void => {
  const { request } = reply;
  const isAnswered = reply.raw.writableFinished;
  const statusCode = isAnswered ? reply.statusCode : undefined;
  const facts: RequestFacts = {
    method: request.method,
    url: request.url,
    route: request.routeOptions.url,
    userAgent: request.headers['user-agent'],
    version,
    statusCode
  };
  const event = finishWideEvent(draft, facts);
  const level = levelOf(event);

  request.log[level](event, 'Request');
};

const keepError = (request: FastifyRequest, _reply: FastifyReply, error: Error, next: () => void): void => {
  recordError(request, error);
  next();
};

const addWideEvent: FastifyPluginCallback<WideEventOptions> = (app, { version }, done) => {
  const startEvent = (request: FastifyRequest, reply: FastifyReply, next: () => void): void => {
    const draft = startWideEvent(request);

    // `close` comes exactly once, both after an answer and after a lost connection.
    reply.raw.once('close', () => writeWideEvent(draft, reply, version));
    reply.header('x-request-id', request.id);
    runWithLogger(request.log, () => runWithWideEvent(draft, next));
  };

  // eslint-disable-next-line no-restricted-properties -- lines outside a request have no `request.log`
  useAppLogger(app.log);
  app.setGenReqId(() => randomUUID());
  app.addHook('onRequest', startEvent);
  app.addHook('onError', keepError);
  done();
};

/** Writes one line per request, with everything about it. Register it first, so that it sees every route. */
export const wideEventPlugin = fp(addWideEvent, { name: 'wide-event', fastify: '5.x' });
