// Starts the dev server of the web app. `PORT` is the port of the server behind `/api`, but Angular's dev server would
// take it for its own, before its option `port`. So the value goes to `proxy.conf.mjs` under another name. `PORT` stays
// set and empty, because Nx would read it again from a root `.env`.
//
// Nx runs inside this process and not as its child: then a signal reaches it, and it ends everything it started.
process.env.API_PORT = process.env.PORT ?? '';
process.env.PORT = '';
process.argv.push('run', 'frontend-web:serve');

await import('nx');
