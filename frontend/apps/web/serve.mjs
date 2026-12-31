// Starts the dev server of the web app. `PORT` is the port of the server behind `/api`, but Angular's dev server would
// take it for its own, before its option `port`. So the value goes to `proxy.conf.mjs` under another name. `PORT` stays
// set and empty, because Nx would read it again from a root `.env`.
import { spawn } from 'node:child_process';

const { PORT = '', ...env } = process.env;
const child = spawn('pnpm exec nx run frontend-web:serve-page', {
  env: { ...env, API_PORT: PORT, PORT: '' },
  shell: true,
  stdio: 'inherit'
});

let isStopping = false;

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    isStopping = true;
    child.kill(signal);
  });
}

// `code` is null after a signal. That is a success only when this script passed the signal on.
child.on('exit', (code) => {
  const codeAfterSignal = isStopping ? 0 : 1;

  process.exit(code ?? codeAfterSignal);
});
