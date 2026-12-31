// Not `import { z }`: with that form the web bundle keeps every language of zod.
import * as z from 'zod';

const statusCode = z.int().min(400).max(599);
const code = z.string().min(1);
const message = z.string();
const requestId = z.string();

export const apiErrorSchema = z.object({ statusCode, code, message, requestId });
