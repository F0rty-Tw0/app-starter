import { LogController } from 'fastify';
import type { FastifyReply, FastifyRequest } from 'fastify';

import { recordError } from '../domain-logic/wide-event.ts';

const writeNothing = (): void => undefined;

const recordInEvent = (error: Error, request: FastifyRequest): void => recordError(request, error);

// Fastify's own text and error name the whole address, and its query can hold personal data.
const warnOfSecondAnswer = (_error: Error, request: FastifyRequest, reply: FastifyReply): void => {
  const { method } = request;
  const route = request.routeOptions.url;

  reply.log.warn({ method, route }, 'The handler answered twice, is a "return reply" missing?');
};

/** For Fastify's `logController`: the wide event replaces Fastify's own lines about each request, and the id is called `requestId`. */
export const createLogController = (): LogController => {
  const controller = new LogController({ requestIdLogLabel: 'requestId' });

  controller.incomingRequest = writeNothing;
  controller.requestCompleted = writeNothing;
  controller.defaultErrorLog = writeNothing;
  controller.routeNotFound = writeNothing;
  controller.streamError = recordInEvent;
  controller.writeHeadError = recordInEvent;
  controller.replyAlreadySent = warnOfSecondAnswer;
  controller.headersAlreadySent = warnOfSecondAnswer;

  return controller;
};
