export { LANGUAGE_STORAGE_KEY } from './lib/language/common/language.const.ts';

export { redirectToLanguage } from './lib/language/domain-logic/language.redirect.ts';

export { LanguageService } from './lib/language/domain-logic/language.service.ts';

export { provideTranslation } from './lib/language/domain-logic/translation.provider.ts';

export { languageGuard, languageMatch } from './lib/language/feature/language.guard.ts';

export type { TextLoaders, TextsByLanguage } from './lib/texts/common/texts.type.ts';

export { findTextProblems } from './lib/texts/utils/find-text-problems.util.ts';
