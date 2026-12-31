import { APP_NAME } from '@app/shared-common';

import { buildApp } from './shell/build-app.ts';

const { HOST = '127.0.0.1', PORT = '3000' } = process.env;
const logger = { name: APP_NAME };
const app = await buildApp({ logger });

await app.listen({ host: HOST, port: Number(PORT) });
