import { DOCUMENT, Service, inject } from '@angular/core';

import type { BrowserLog } from '@app/shared-common';

import { BROWSER_LOG_LINE_LIMIT } from '../common/browser-logger.const.ts';
import { sendBrowserLog } from '../data-access/browser-log.api.ts';
import { IS_PRODUCTION_BUILD } from '../data-access/production-build.token.ts';
import { toBrowserLog } from '../utils/to-browser-log.util.ts';

/** Writes to the console. A production build also sends the line to the server. */
@Service()
export class BrowserLogger {
  private readonly document: Document = inject(DOCUMENT);
  private readonly isProductionBuild: boolean = inject(IS_PRODUCTION_BUILD);
  private readonly sentLines: Set<string> = new Set<string>();

  /** Takes a text or anything that code can throw. */
  public warn(problem: unknown): void {
    console.warn(problem);
    this.send('warn', problem);
  }

  /** Takes a text or anything that code can throw. */
  public error(problem: unknown): void {
    console.error(problem);
    this.send('error', problem);
  }

  private send(level: BrowserLog['level'], problem: unknown): void {
    if (!this.isProductionBuild) return;

    const line = toBrowserLog(level, problem, this.document.location.pathname);
    const key = JSON.stringify(line);
    const isSent = this.sentLines.has(key);

    if (isSent || this.sentLines.size >= BROWSER_LOG_LINE_LIMIT) return;

    this.sentLines.add(key);
    void sendBrowserLog(line);
  }
}
