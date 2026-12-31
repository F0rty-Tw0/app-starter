import type * as z from 'zod';

import type { apiErrorSchema } from './api-error.schema.ts';

export type ApiError = z.infer<typeof apiErrorSchema>;
