import { readSettings } from '@app/server-kit';
import * as z from 'zod';

const WHOLE_NUMBER = /^\d+$/;

const portNumber = z.int().max(65_535);

const appEnvSchema = z.object({
  HOST: z.string().default('127.0.0.1'),
  /** 0 means any free port. */
  PORT: z.string().regex(WHOLE_NUMBER).transform(Number).pipe(portNumber).default(3000),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  APP_VERSION: z.string().optional(),
  /** A file or `:memory:`. It has no default, because a wrong one loses data on a deployed machine. */
  DATABASE_PATH: z.string(),
  /** Folder with the built web app. Without it only `/health` and `/api` answer. */
  WEB_ROOT: z.string().optional()
});

type AppEnv = z.infer<typeof appEnvSchema>;

/** Reads the settings from `process.env`. Call it once, at the start. */
export const readAppEnv = (source: NodeJS.ProcessEnv): AppEnv => readSettings(appEnvSchema, source);
