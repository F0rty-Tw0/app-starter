import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { provideErrorHandling } from './error-handling.provider.ts';
import { GlobalErrorHandler } from './global-error-handler.service.ts';

describe('FEATURE: error handling provider', () => {
  describe('GIVEN an app with error handling', () => {
    it('WHEN Angular asks for its error handler THEN it gets the global one', () => {
      TestBed.configureTestingModule({ providers: [provideErrorHandling()] });

      const errorHandler = TestBed.inject(ErrorHandler);

      expect(errorHandler).toBe(TestBed.inject(GlobalErrorHandler));
    });
  });
});
