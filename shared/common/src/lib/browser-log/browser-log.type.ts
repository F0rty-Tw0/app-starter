import type * as z from 'zod';

import type { browserLogSchema } from './browser-log.schema.ts';

export type BrowserLog = z.infer<typeof browserLogSchema>;
