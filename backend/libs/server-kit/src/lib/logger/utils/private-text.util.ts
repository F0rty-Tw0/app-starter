const EMAIL_SIGN = /@|%40/;

// The first part takes each JSON escape as a whole: `\na@b.dk` must become `\n[email]`, because `\[email]` is not valid JSON.
// The lengths have limits, so a long text without an address cannot make the search slow.
const ESCAPE_OR_EMAIL =
  /(?<escape>\\(?:u[\da-f]{4}|.))|[\p{L}\p{N}._%+'-]{1,64}(?:@|%40)(?:[\p{L}\p{N}-]{1,63}\.){1,8}\p{L}[\p{L}\p{N}-]{1,62}/giu;

const JSON_TEXT = String.raw`"(?:[^"\\]|\\.)*"`;
const JSON_TEXTS = String.raw`\[(?:${JSON_TEXT},?)*\]`;
const SECRET_FIELD = `"(?:(?:proxy-)?authorization|(?:set-)?cookie)":(?:${JSON_TEXT}|${JSON_TEXTS})`;
const SECRET_HEADER = new RegExp(`${SECRET_FIELD},|,?${SECRET_FIELD}`, 'gi');

const keepEscape = (_match: string, escape: string | undefined): string => {
  return escape ?? '[email]';
};

/** Takes the headers with logins and cookies, of requests and answers, out of a JSON line, at any depth, and hides each email address. */
export const hidePrivateText = (line: string): string => {
  const withoutHeaders = line.replace(SECRET_HEADER, '');
  const hasEmailSign = EMAIL_SIGN.test(withoutHeaders);

  if (!hasEmailSign) return withoutHeaders;

  return withoutHeaders.replace(ESCAPE_OR_EMAIL, keepEscape);
};
