import { posix, win32 } from 'node:path';

import { isHashedFile } from './hashed-file.util.ts';

const HASHED = ['main-BVR77T4N.js', 'styles-JB5XCWN7.css', 'chunk-CFWRoN-q.js', 'media/font-4XYWS45G.woff2'];
const NOT_HASHED = ['index.html', 'main-carousel.js', 'service-precomposed.js', 'media/font.woff2', 'other/font-4XYWS45G.woff2'];

describe('FEATURE: hashed file', () => {
  describe.each([
    { system: 'Linux', path: posix },
    { system: 'Windows', path: win32 }
  ])('GIVEN the file paths of $system', ({ path }) => {
    it.each(HASHED)('WHEN the file is %s THEN its name holds a hash', (name) => {
      const filePath = path.join('/srv/web', name);

      const isHashed = isHashedFile(filePath);

      expect(isHashed).toBe(true);
    });

    it.each(NOT_HASHED)('WHEN the file is %s THEN its name holds no hash', (name) => {
      const filePath = path.join('/srv/web', name);

      const isHashed = isHashedFile(filePath);

      expect(isHashed).toBe(false);
    });
  });
});
