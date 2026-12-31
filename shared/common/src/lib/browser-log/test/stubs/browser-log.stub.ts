import type { BrowserLog } from '../../browser-log.type.ts';

export const BROWSER_LOG_STUB: BrowserLog = {
  level: 'error',
  message: 'Something broke',
  stack: 'Error: Something broke\n    at main.js:1:1',
  path: '/en/notes'
};
