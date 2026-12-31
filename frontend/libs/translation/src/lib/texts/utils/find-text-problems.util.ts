import type { Translation } from '@jsverse/transloco';

type TextEntry = [key: string, text: unknown];

const isGroup = (value: unknown): value is object => typeof value === 'object' && value !== null;

const listTexts = (group: object, prefix = ''): TextEntry[] => {
  const listEntry = ([name, value]: TextEntry): TextEntry[] => {
    const key = `${prefix}${name}`;

    if (!isGroup(value)) return [[key, value]];

    const texts = listTexts(value, `${key}.`);

    if (texts.length > 0) return texts;

    // A group without texts stands in the list as an empty text, else nobody would see it.
    return [[key, '']];
  };

  return Object.entries(group).flatMap(listEntry);
};

const describeProblem = (text: unknown): string | undefined => {
  if (text === undefined) return 'is missing';

  if (typeof text !== 'string') return 'is not a text';

  return text.trim() === '' ? 'is empty' : undefined;
};

/** Compares the texts of the given languages. An empty list means the same keys everywhere and no empty text. */
export const findTextProblems = (textsByLanguage: Readonly<Record<string, Translation>>): string[] => {
  const groups = Object.values(textsByLanguage);
  const entries = groups.flatMap((group) => listTexts(group));
  const keys = new Set(entries.map(([key]) => key));
  const problems: string[] = [];

  for (const [language, group] of Object.entries(textsByLanguage)) {
    const texts = new Map(listTexts(group));

    for (const key of keys) {
      const problem = describeProblem(texts.get(key));

      if (problem) problems.push(`${language}: "${key}" ${problem}`);
    }
  }

  return problems;
};
