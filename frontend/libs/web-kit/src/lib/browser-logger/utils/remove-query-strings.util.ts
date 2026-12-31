/**
 * A query string runs to the next space. What closes the address stays: brackets, quotes, a full stop, and the line and
 * column in a stack. `a?.b` and a question mark at the end of a sentence are no query strings.
 */
const QUERY_STRING = /\?(?![\s?.,:;)\]}"'`]|$)\S*?(?=(?::\d+){0,2}[.,:;)\]}"'`]{0,3}(?:\s|$))/g;

export const removeQueryStrings = (text: string): string => text.replace(QUERY_STRING, '');
