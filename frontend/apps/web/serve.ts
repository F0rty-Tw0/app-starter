// Starts the dev server of the web app. `PORT` is the port of the server behind `/api`, but Angular's dev server takes
// it for its own, before its option `port`. So the value goes to `proxy.config.ts` under another name, and `PORT` gets
// the port of the page. It must not be empty: then Nx would fill it again from a root `.env`.
//
// Nx runs inside this process and not as its child: then a signal reaches it, and it ends everything it started.
process.env['API_PORT'] = process.env['PORT'] ?? '';
process.env['PORT'] = '4200';
process.argv.push('run', 'frontend-web:serve');

await import('nx');

// Without an import or export TypeScript does not take this file for a module, and refuses `await` here.
export {};
