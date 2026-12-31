export { API_PREFIX, API_ROUTES } from './lib/api/api.const.ts';

export { apiErrorSchema } from './lib/api/api-error.schema.ts';

export type { ApiError } from './lib/api/api-error.type.ts';

export { APP_NAME } from './lib/app/app.const.ts';

export { BROWSER_LOG_MESSAGE_LENGTH, BROWSER_LOG_PATH_LENGTH, BROWSER_LOG_STACK_LENGTH } from './lib/browser-log/browser-log.const.ts';

export { browserLogSchema } from './lib/browser-log/browser-log.schema.ts';

export type { BrowserLog } from './lib/browser-log/browser-log.type.ts';

export { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from './lib/language/language.const.ts';

export type { SupportedLanguage } from './lib/language/language.type.ts';

export { NOTE_TEXT_LENGTH } from './lib/note/note.const.ts';

export { newNoteSchema, noteListSchema, noteParamsSchema, noteSchema } from './lib/note/note.schema.ts';

export type { NewNote, Note, NoteList, NoteParams } from './lib/note/note.type.ts';
