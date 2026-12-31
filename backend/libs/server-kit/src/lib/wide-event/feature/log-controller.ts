import { LogController } from 'fastify';
import type { FastifyRequest } from 'fastify';

import { recordError } from '../domain-logic/wide-event.ts';

const writeNothing = (): void => undefined;

const recordInEvent = (error: Error, request: FastifyRequest): void => recordError(request, error);

/** For Fastify's `logController`: the wide event replaces Fastify's own lines about each request, and the id is called `requestId`. */
export const createLogController = (): LogController => {
  const controller = new LogController({ requestIdLogLabel: 'requestId' });

  controller.incomingRequest = writeNothing;
  controller.requestCompleted = writeNothing;
  controller.defaultErrorLog = writeNothing;
  controller.routeNotFound = writeNothing;
  controller.streamError = recordInEvent;
  controller.writeHeadError = recordInEvent;

  return controller;
};
