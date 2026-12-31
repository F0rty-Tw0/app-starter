import { TestBed } from '@angular/core/testing';

import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';

import { TEXT_LOADERS_STUB } from '../../test/stubs/texts.stub.ts';
import type { TextFile, TextLoaders } from '../common/texts.type.ts';
import { provideTexts } from './texts.provider.ts';
import { TextsService } from './texts.service.ts';

const startTexts = (loaders: TextLoaders): TextsService => {
  TestBed.configureTestingModule({ providers: [provideTexts(loaders)] });

  return TestBed.inject(TextsService);
};

describe('FEATURE: texts service', () => {
  beforeEach(() => {
    document.documentElement.lang = '';
    // Transloco reports a language that does not load, but only in a build for development.
    vi.spyOn(console, 'error').mockReturnValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('GIVEN texts that load', () => {
    describe('WHEN Danish is activated', () => {
      let texts: TextsService;

      beforeEach(async () => {
        texts = startTexts(TEXT_LOADERS_STUB);
        await firstValueFrom(texts.activate$('da'));
      });

      it('THEN the texts are Danish', () => {
        const title = TestBed.inject(TranslocoService).translate('home.title');

        expect(title).toBe('Hjem');
      });

      it('THEN the language is Danish', () => {
        expect(texts.language()).toBe('da');
      });

      it('THEN the page says that it is Danish', () => {
        expect(document.documentElement.lang).toBe('da');
      });
    });

    it('WHEN nobody waits for the answer THEN nothing changes', () => {
      const texts = startTexts(TEXT_LOADERS_STUB);

      texts.activate$('da');

      expect(texts.language()).toBe('en');
    });
  });

  describe('GIVEN Danish texts that load slowly', () => {
    it('WHEN English is activated meanwhile THEN the late Danish answer changes nothing', async () => {
      const danishFile = Promise.withResolvers<TextFile>();
      const texts = startTexts({ ...TEXT_LOADERS_STUB, da: async () => danishFile.promise });
      const danish = firstValueFrom(texts.activate$('da'));

      await firstValueFrom(texts.activate$('en'));

      danishFile.resolve({ default: {} });
      await danish;

      expect([texts.language(), document.documentElement.lang]).toStrictEqual(['en', 'en']);
    });
  });

  describe('GIVEN Danish texts that do not load', () => {
    const failingLoaders: TextLoaders = { ...TEXT_LOADERS_STUB, da: async () => Promise.reject(new Error('Offline')) };

    it('WHEN Danish is activated THEN the error says which language did not load', async () => {
      const texts = startTexts(failingLoaders);

      const activation = firstValueFrom(texts.activate$('da'));

      await expect(activation).rejects.toThrow('The texts in "da" did not load');
    });

    it('WHEN Danish is activated THEN the cause of the error is what stopped the file', async () => {
      const texts = startTexts(failingLoaders);

      const activation = firstValueFrom(texts.activate$('da'));

      await expect(activation).rejects.toHaveProperty('cause', new Error('Offline'));
    });

    it('WHEN Danish is activated THEN the language stays', async () => {
      const texts = startTexts(failingLoaders);

      await Promise.allSettled([firstValueFrom(texts.activate$('da'))]);

      expect(texts.language()).toBe('en');
    });

    it('WHEN Danish is activated again after the connection is back THEN it loads', async () => {
      const loadDanish = vi.fn(TEXT_LOADERS_STUB.da).mockRejectedValue(new Error('Offline'));
      const texts = startTexts({ ...TEXT_LOADERS_STUB, da: loadDanish });

      await Promise.allSettled([firstValueFrom(texts.activate$('da'))]);
      loadDanish.mockImplementation(TEXT_LOADERS_STUB.da);

      await firstValueFrom(texts.activate$('da'));

      expect(texts.language()).toBe('da');
    });
  });
});
