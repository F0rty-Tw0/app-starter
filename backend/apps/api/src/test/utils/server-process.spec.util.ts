import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { join } from 'node:path';

import type { ServerProcess } from '../common/server-process.type.ts';

const MAIN_FILE = join(import.meta.dirname, '../../main.ts');

/** Starts `main.ts` as its own process, with only the given settings. */
export const startServerProcess = (settings: NodeJS.ProcessEnv): ServerProcess => {
  const child = spawn(process.execPath, [MAIN_FILE], { env: settings, stdio: ['ignore', 'pipe', 'inherit'] });
  const chunks: Buffer[] = [];
  const readExitCode = async (): Promise<number | null> => {
    await once(child, 'close');

    return child.exitCode;
  };
  const output = (): string => Buffer.concat(chunks).toString();

  child.stdout.on('data', (chunk: Buffer) => chunks.push(chunk));
  const serverProcess: ServerProcess = { child, output, exitCode: readExitCode() };

  return serverProcess;
};
