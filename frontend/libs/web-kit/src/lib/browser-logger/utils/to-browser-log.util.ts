import { BROWSER_LOG_MESSAGE_LENGTH, BROWSER_LOG_PATH_LENGTH, BROWSER_LOG_STACK_LENGTH } from '@app/shared-common';
import type { BrowserLog } from '@app/shared-common';

import { cleanAddresses } from './clean-addresses.util.ts';

const UNKNOWN_ERROR = 'Unknown error';

/** Ends a chain of causes that leads back to itself. */
const CAUSE_LIMIT = 3;

const isObject = (value: unknown): value is object => typeof value === 'object' && value !== null;

const readText = (value: unknown, key: 'message' | 'name' | 'stack'): string => {
  if (!isObject(value)) return '';

  const text: unknown = Reflect.get(value, key);

  return typeof text === 'string' ? text : '';
};

const cleanText = (text: string, length: number): string => cleanAddresses(text).slice(0, length);

const readMessage = (problem: unknown): string => {
  if (typeof problem === 'string') return problem;

  const message = readText(problem, 'message');
  const name = readText(problem, 'name');

  return message === '' ? name : message;
};

/** The first message is that of the problem itself. */
const readMessages = (problem: unknown): string[] => {
  const messages = [readMessage(problem)];
  let current = problem;

  while (isObject(current) && messages.length <= CAUSE_LIMIT) {
    current = Reflect.get(current, 'cause');
    messages.push(readMessage(current));
  }

  return messages.filter((message) => message !== '');
};

/** Takes any value, because code can throw anything. The line always fits the contract. */
export const toBrowserLog = (level: BrowserLog['level'], problem: unknown, path: string): BrowserLog => {
  const problemMessage = readMessages(problem).join('. Cause: ');
  const problemStack = readText(problem, 'stack');
  const message = cleanText(problemMessage, BROWSER_LOG_MESSAGE_LENGTH) || UNKNOWN_ERROR;
  const stack = cleanText(problemStack, BROWSER_LOG_STACK_LENGTH);
  const line: BrowserLog = { level, message, path: cleanText(path, BROWSER_LOG_PATH_LENGTH) };

  if (stack === '') return line;

  const lineWithStack: BrowserLog = { ...line, stack };

  return lineWithStack;
};
