import en from './en-US.json';

export type TextKey = keyof typeof en;

let client = 'en_US';

export function setLocale(locale: string): void {
  client = locale;
}

export const clientLocale = (): string => client;

export const t = (key: TextKey): string => en[key];

export const locale = (): string => 'en-US';
