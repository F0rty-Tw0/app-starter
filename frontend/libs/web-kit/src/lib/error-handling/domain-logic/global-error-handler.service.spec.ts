import { TestBed } from '@angular/core/testing';

import { BrowserLogger } from '../../browser-logger/domain-logic/browser-logger.service.ts';
import { GlobalErrorHandler } from './global-error-handler.service.ts';

describe('FEATURE: global error handler', () => {
  describe('GIVEN a value that no code caught', () => {
    it.each([new Error('Broken'), 'Plain text', undefined])('WHEN it is %s THEN the logger gets it as an error', (thrown) => {
      const logger = TestBed.inject(BrowserLogger);
      const logError = vi.spyOn(logger, 'error').mockReturnValue();

      TestBed.inject(GlobalErrorHandler).handleError(thrown);

      expect(logError).toHaveBeenCalledExactlyOnceWith(thrown);
    });
  });
});
