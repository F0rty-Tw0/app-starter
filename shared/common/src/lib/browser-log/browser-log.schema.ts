// Not `import { z }`: with that form the web bundle keeps every language of zod.
import * as z from 'zod';

import { BROWSER_LOG_MESSAGE_LENGTH, BROWSER_LOG_PATH_LENGTH, BROWSER_LOG_STACK_LENGTH } from './browser-log.const.ts';

const WITHOUT_QUERY = /^[^?]*$/;

const level = z.enum(['warn', 'error']);
const message = z.string().min(1).max(BROWSER_LOG_MESSAGE_LENGTH);
const stack = z.string().max(BROWSER_LOG_STACK_LENGTH).optional();
const path = z.string().max(BROWSER_LOG_PATH_LENGTH).regex(WITHOUT_QUERY, 'Must not hold a query string');

export const browserLogSchema = z.object({ level, message, stack, path });
