import type * as z from 'zod';

type SettingsSource = Readonly<Record<string, string | undefined>>;

/** Checks settings such as `process.env`. An empty value counts as missing. The error names every wrong variable and shows no value. */
export const readSettings = <TSchema extends z.ZodType>(schema: TSchema, source: SettingsSource): z.output<TSchema> => {
  const entries = Object.entries(source);
  const filled = Object.fromEntries(entries.filter(([, value]) => value !== undefined && value !== ''));
  const result = schema.safeParse(filled);

  if (result.success) return result.data;

  const describeIssue = ({ path: [key] }: z.core.$ZodIssue): string => {
    if (key === undefined) return '(a rule about several settings)';

    const name = String(key);
    const reason = Object.hasOwn(filled, name) ? 'wrong' : 'missing';

    return `${name} (${reason})`;
  };
  const problems = new Set(result.error.issues.map(describeIssue));
  const problemList = Array.from(problems).join(', ');

  throw new Error(`Settings are missing or wrong: ${problemList}`);
};
