import type * as z from 'zod';

type SettingsSource = Readonly<Record<string, string | undefined>>;

/** Checks settings such as `process.env`. An empty value counts as missing. The error names every wrong variable and shows no value. */
export const readSettings = <TSchema extends z.ZodType>(schema: TSchema, source: SettingsSource): z.output<TSchema> => {
  const entries = Object.entries(source);
  const filled = Object.fromEntries(entries.filter(([, value]) => value !== undefined && value !== ''));
  const result = schema.safeParse(filled);

  if (result.success) return result.data;

  const describeName = (name: string): string => {
    const reason = Object.hasOwn(filled, name) ? 'wrong' : 'missing';

    return `${name} (${reason})`;
  };
  const names = result.error.issues.map(({ path: [name] }) => String(name));
  const uniqueNames = new Set(names);
  const problems = Array.from(uniqueNames, describeName);

  throw new Error(`Settings are missing or wrong: ${problems.join(', ')}`);
};
