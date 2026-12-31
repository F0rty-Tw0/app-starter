/**
 * The names that the web build gives its files: `main-BVR77T4N.js`, `styles-JB5XCWN7.css`, `media/font-4XYWS45G.woff2`,
 * and `chunk-CFWRoN-q.js`, where the hash can also hold small letters, `-` and `_`. The path is one of the file system,
 * so on Windows it has backslashes.
 */
const HASHED_FILE = /[\\/](?:(?:main|styles|media[\\/][^\\/]+)-[2-7A-Z]{8}|chunk-[\w-]{8})\.\w+$/;

/** The hash changes with the content, so such a file never changes under its name. */
export const isHashedFile = (path: string): boolean => HASHED_FILE.test(path);
