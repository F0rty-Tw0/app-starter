import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { browserLogSchema } from '@app/shared-common';
import type { BrowserLog } from '@app/shared-common';
import type { Mock } from 'vitest';

import { IS_PRODUCTION_BUILD } from '../data-access/production-build.token.ts';
import { BrowserLogger } from './browser-logger.service.ts';

const PATH = '/en/notes';

describe('FEATURE: browser logger', () => {
  let logger: BrowserLogger;
  let fetchSpy: Mock<typeof fetch>;

  const startLogger = (isProductionBuild: boolean): void => {
    TestBed.overrideProvider(IS_PRODUCTION_BUILD, { useValue: isProductionBuild });
    logger = TestBed.inject(BrowserLogger);
  };
  const readLine = (body: unknown): BrowserLog => {
    const line: unknown = JSON.parse(String(body));

    return browserLogSchema.parse(line);
  };
  const readSentLines = (): BrowserLog[] => fetchSpy.mock.calls.map(([, options]) => readLine(options?.body));

  beforeEach(() => {
    fetchSpy = vi.fn<typeof fetch>().mockResolvedValue(new Response());
    vi.stubGlobal('fetch', fetchSpy);
    vi.spyOn(console, 'error').mockReturnValue();
    vi.spyOn(console, 'warn').mockReturnValue();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('GIVEN a build for development', () => {
    beforeEach(() => {
      startLogger(false);
    });

    it('WHEN an error is logged THEN the console gets the thrown value itself', () => {
      const error = new Error('Broken');

      logger.error(error);

      expect(console.error).toHaveBeenCalledExactlyOnceWith(error);
    });

    it('WHEN a warning is logged THEN the console gets it as a warning', () => {
      logger.warn('Slow');

      expect(console.warn).toHaveBeenCalledExactlyOnceWith('Slow');
    });

    it('WHEN an error is logged THEN nothing is sent', () => {
      logger.error('Broken');

      expect(fetchSpy).not.toHaveBeenCalled();
    });
  });

  describe('GIVEN a production build', () => {
    beforeEach(() => {
      history.replaceState(null, '', `${PATH}?token=abc`);
      startLogger(true);
    });

    afterEach(() => {
      history.replaceState(null, '', '/');
    });

    it('WHEN an error is logged THEN the console gets it too', () => {
      logger.error('Broken');

      expect(console.error).toHaveBeenCalledExactlyOnceWith('Broken');
    });

    it('WHEN an error is logged THEN its line is sent with the path of the page', () => {
      logger.error('Broken');

      expect(readSentLines()).toStrictEqual([{ level: 'error', message: 'Broken', path: PATH }]);
    });

    it('WHEN a warning is logged THEN its line is sent as a warning', () => {
      logger.warn('Slow');

      expect(readSentLines()).toStrictEqual([{ level: 'warn', message: 'Slow', path: PATH }]);
    });

    it('WHEN an error that the page shows is a fault in the code THEN it is logged and sent', () => {
      const error = new Error('The answer breaks the contract');

      logger.handledError(error);

      expect([vi.mocked(console.error).mock.calls, readSentLines().map(({ message }) => message)]).toStrictEqual([
        [[error]],
        ['The answer breaks the contract']
      ]);
    });

    it('WHEN an error that the page shows is a failed request THEN it is neither logged nor sent', () => {
      logger.handledError(new HttpErrorResponse({ status: 500 }));

      expect([vi.mocked(console.error).mock.calls, fetchSpy.mock.calls]).toStrictEqual([[], []]);
    });

    it('WHEN the same line comes again THEN it is sent once', () => {
      logger.error('Broken');
      logger.error('Broken');

      expect(fetchSpy).toHaveBeenCalledOnce();
    });

    it('WHEN the same text comes as a warning and as an error THEN both are sent', () => {
      logger.warn('Broken');
      logger.error('Broken');

      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });

    it('WHEN 11 different lines come THEN the first 10 are sent', () => {
      const texts = Array.from({ length: 11 }, (_, index) => `Broken ${index}`);

      for (const text of texts) logger.error(text);

      const messages = readSentLines().map(({ message }) => message);

      expect(messages).toStrictEqual(texts.slice(0, 10));
    });

    it('WHEN sending fails THEN the logger adds nothing to the console', async () => {
      fetchSpy.mockRejectedValue(new TypeError('Failed to fetch'));

      logger.error('Broken');
      await Promise.resolve();

      expect(console.error).toHaveBeenCalledExactlyOnceWith('Broken');
    });
  });
});
