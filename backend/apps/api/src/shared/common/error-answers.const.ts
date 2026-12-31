import { apiErrorSchema } from '@app/shared-common';

/** For the `response` schema of every route. */
export const ERROR_ANSWERS = { '4xx': apiErrorSchema, '5xx': apiErrorSchema };
