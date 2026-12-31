import { TestBed } from '@angular/core/testing';

import { firstValueFrom } from 'rxjs';

import { TEXT_LOADERS_STUB } from '../../test/stubs/texts.stub.ts';
import type { TextLoaders } from '../common/texts.type.ts';
import { TEXT_LOADERS } from './text-loaders.token.ts';
import { TextsLoader } from './texts.loader.ts';

const createLoader = (loaders: TextLoaders): TextsLoader => {
  const providers = [{ provide: TEXT_LOADERS, useValue: loaders }];

  TestBed.configureTestingModule({ providers });

  return TestBed.inject(TextsLoader);
};

describe('FEATURE: texts loader', () => {
  describe('GIVEN one import per language', () => {
    it('WHEN the Danish texts are asked for THEN they come from the Danish file', async () => {
      const loader = createLoader(TEXT_LOADERS_STUB);

      const texts = await firstValueFrom(loader.getTranslation('da'));

      expect(texts).toHaveProperty('home.title', 'Hjem');
    });

    it('WHEN one language is asked for THEN the others are not loaded', async () => {
      const en = vi.fn(TEXT_LOADERS_STUB.en);
      const loader = createLoader({ ...TEXT_LOADERS_STUB, en });

      await firstValueFrom(loader.getTranslation('da'));

      expect(en).not.toHaveBeenCalled();
    });

    it('WHEN an unknown language is asked for THEN the error names it', async () => {
      const loader = createLoader(TEXT_LOADERS_STUB);

      const texts = firstValueFrom(loader.getTranslation('fr'));

      await expect(texts).rejects.toThrow('There are no texts in "fr"');
    });
  });
});
