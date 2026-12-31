import { setImmediate as nextTurn } from 'node:timers/promises';

import type { FastifyInstance } from 'fastify';

import { logger } from '../../logger/domain-logic/logger.ts';

/** Closes the app. Connections that are still open after the deadline are cut. */
export const closeInTime = async (app: FastifyInstance, deadlineMs: number): Promise<void> => {
  const cutConnections = (): void => {
    logger.warn('Connections were still open at the deadline and are cut', { deadlineMs });
    app.server.closeAllConnections();
  };
  const deadline = setTimeout(cutConnections, deadlineMs);

  try {
    await app.close();
    // The line of a cut request comes with its close event, which Node sends between these two turns.
    await nextTurn();
    await nextTurn();
  } finally {
    clearTimeout(deadline);
  }
};
