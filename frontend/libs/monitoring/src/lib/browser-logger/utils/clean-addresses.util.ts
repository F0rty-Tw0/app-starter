/**
 * A query string runs to the next space. What closes the address stays: brackets, quotes, a full stop, and the line and
 * column in a stack. `a?.b` and a question mark at the end of a sentence are no query strings.
 */
const QUERY_STRING = /\?(?![\s?.,:;)\]}"'`]|$)\S*?(?=(?::\d+){0,2}[.,:;)\]}"'`]{0,3}(?:\s|$))/g;

/** Ends like a query string. Only behind a slash, because `#5` and `Notes.#load` are no fragments. */
const FRAGMENT = /(\/[^\s/#]*)#\S*?(?=(?::\d+){0,2}[.,:;)\]}"'`]{0,3}(?:\s|$))/g;

/** A query string and a fragment can hold secrets, such as a token. */
export const cleanAddresses = (text: string): string => text.replace(QUERY_STRING, '').replace(FRAGMENT, '$1');
