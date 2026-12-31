import type { DoneFuncWithErrOrRes, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

/** After the stop begins, each answer ends its connection. Otherwise an open connection keeps the server alive. */
export const closeConnectionsWhenStopping = (app: FastifyInstance): void => {
  let isStopping = false;

  const markStopping = (done: () => void): void => {
    isStopping = true;
    done();
  };

  const endConnection = (_request: FastifyRequest, reply: FastifyReply, _payload: unknown, done: DoneFuncWithErrOrRes): void => {
    if (isStopping) reply.header('connection', 'close');

    done();
  };

  app.addHook('preClose', markStopping);
  app.addHook('onSend', endConnection);
};
