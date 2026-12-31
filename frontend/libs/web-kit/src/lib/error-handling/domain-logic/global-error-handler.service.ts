import { Service, inject } from '@angular/core';
import type { ErrorHandler } from '@angular/core';

import { BrowserLogger } from '../../browser-logger/domain-logic/browser-logger.service.ts';

@Service()
export class GlobalErrorHandler implements ErrorHandler {
  private readonly logger: BrowserLogger = inject(BrowserLogger);

  public handleError(error: unknown): void {
    this.logger.error(error);
  }
}
