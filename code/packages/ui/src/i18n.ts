import { en } from './locales/en.js';
import { ja } from './locales/ja.js';
import { ko } from './locales/ko.js';
import { zh } from './locales/zh.js';

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;
export const dictionaries: Record<string, Messages> = { en, ja, ko, zh, 'zh-CN': zh };

export function translator(language = 'zh-CN') {
  const messages = dictionaries[language] ?? dictionaries[language.split('-')[0]!.toLowerCase()] ?? en;
  return (key: MessageKey, ...args: (string | number)[]): string =>
    messages[key].replace(/\{(\d+)\}/g, (_, index: string) => String(args[Number(index)] ?? ''));
}

/** Serialize a value inside an inline script without closing the surrounding HTML element. */
export function scriptValue(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}
