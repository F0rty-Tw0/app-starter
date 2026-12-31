import type { FastifyServerOptions } from 'fastify';

export type BuildAppOptions = {
  readonly logger: NonNullable<FastifyServerOptions['logger']>;
  /** A file or `:memory:`. */
  readonly databasePath: string;
  readonly appVersion?: string | undefined;
  /** Folder with the built web app. */
  readonly webRoot?: string | undefined;
};
