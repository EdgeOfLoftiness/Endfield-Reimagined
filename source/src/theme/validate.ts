export type TokenKind = 'color' | 'length' | 'duration' | 'weight' | 'easing' | 'font';
export type Transition = 'wipe' | 'fade' | 'slide' | 'zoom';

export interface ThemeManifest {
  name: string;
  label: string;
  version: number;
  extends: string | null;
  tokens: Record<string, string>;
  transition?: Transition;
  backgrounds: Record<string, string>;
  layouts: Record<string, string>;
}

const CORE_TOKENS: Record<string, TokenKind> = {
  'color.bg': 'color',
  'color.surface': 'color',
  'color.border': 'color',
  'color.text': 'color',
  'color.textMuted': 'color',
  'color.accent': 'color',
  'color.onAccent': 'color',
  'font.body': 'font',
  'font.display': 'font',
  'font.displayWeight': 'weight',
  'radius.sm': 'length',
  'radius.md': 'length',
  'radius.pill': 'length',
  'blur.surface': 'length',
  'motion.duration': 'duration',
  'motion.easing': 'easing',
};

const OPTIONAL_KINDS: Record<string, TokenKind> = {
  'color.highlight': 'color',
  'color.danger': 'color',
  'color.onDanger': 'color',
  'color.win': 'color',
  'color.loss': 'color',
  'color.premium': 'color',
  'color.online': 'color',
  'color.away': 'color',
  'color.playing': 'color',
  'color.teamBlue': 'color',
  'color.teamRed': 'color',
  'color.scrim': 'color',
  'color.shade': 'color',
  'color.textShadow': 'color',
  'color.glassTop': 'color',
  'color.glassBottom': 'color',
  'color.glassCard': 'color',
  'color.glassCardHover': 'color',
  'color.bar': 'color',
  'color.sheetTop': 'color',
  'color.sheetBottom': 'color',
  'radius.lg': 'length',
};

export const TOKEN_KINDS: Record<string, TokenKind> = { ...CORE_TOKENS, ...OPTIONAL_KINDS };
export const OPTIONAL_TOKENS: ReadonlySet<string> = new Set(Object.keys(OPTIONAL_KINDS));

export const SCHEMA_URL = 'https://raw.githubusercontent.com/kyso1/ReimaginedLC/master/docs/theme.schema.json';

export const TRANSITIONS: readonly Transition[] = ['wipe', 'fade', 'slide', 'zoom'];

const NUMBER = String.raw`-?(?:\d+(?:\.\d+)?|\.\d+)`;
const COMPONENT = `${NUMBER}%?`;
const HUE = `${NUMBER}(?:%|deg)?`;
const colorFn = (names: string, first: string): string =>
  String.raw`(?:${names})\((?:${first}(?:, ?${COMPONENT}){2}(?:, ?${COMPONENT})?|${first}(?: ${COMPONENT}){2}(?: ?/ ?${COMPONENT})?)\)`;
const COLOR = `#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|${colorFn('rgba?', COMPONENT)}|${colorFn('hsla?', HUE)}`;
const EASING = String.raw`linear|ease|ease-in|ease-out|ease-in-out|cubic-bezier\( ?${NUMBER}(?:, ?${NUMBER}){3} ?\)`;
const FAMILY_CHARS = String.raw`\p{L}\p{N}_-`;
const HAS_LETTER = String.raw`(?=[\p{N}_ -]*\p{L})`;
const QUOTED = String.raw`(?:'${HAS_LETTER}[ ${FAMILY_CHARS}]+'|"${HAS_LETTER}[ ${FAMILY_CHARS}]+")`;
const BARE = String.raw`${HAS_LETTER}[${FAMILY_CHARS}]+(?: [${FAMILY_CHARS}]+)*`;
const FAMILY = `(?:${QUOTED}|${BARE})`;
const FONT = `${FAMILY}(?:, ?${FAMILY})*`;

export const FORMAT: Record<TokenKind, RegExp> = {
  color: new RegExp(`^(?:${COLOR})$`, 'i'),
  length: /^\d+(\.\d+)?(px|rem|%)$/,
  duration: /^\d+(\.\d+)?(ms|s)$/,
  weight: /^[1-9]\d0$/,
  easing: new RegExp(`^(?:${EASING})$`),
  font: new RegExp(`^${FONT}$`, 'u'),
};

const MAX_VALUE = 200;
const MAX_MEDIA_PATH = 300;
const NAME = /^[a-z0-9-]{1,40}$/;
const SIMPLE = /^[a-z0-9-]{1,40}$/i;
const MEDIA_EXT = ['png', 'jpg', 'webp', 'gif', 'webm', 'mp4'].map((e) => [...e].map((c) => `[${c}${c.toUpperCase()}]`).join('')).join('|');
const RELATIVE_MEDIA = new RegExp(String.raw`^[\w.-]+(?:/[\w.-]+)*\.(?:${MEDIA_EXT})$`);
const CLIENT_MEDIA = new RegExp(String.raw`^/(?:fe|lol-game-data/assets)(?:/[\w.-]+)+\.(?:${MEDIA_EXT})$`);
const ROOT_KEYS = new Set(['$schema', 'name', 'label', 'version', 'extends', 'tokens', 'transition', 'backgrounds', 'layouts']);

const isRecord = (v: unknown): v is Record<string, unknown> => {
  if (typeof v !== 'object' || v === null) return false;
  const proto: unknown = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
};
const validMedia = (path: string): boolean =>
  path === '' || (path.length <= MAX_MEDIA_PATH && !path.includes('..') && (RELATIVE_MEDIA.test(path) || CLIENT_MEDIA.test(path)));

type Result = { ok: true; theme: ThemeManifest } | { ok: false; error: string };
const safe = (text: string): string => text.slice(0, 40).replace(/[^\w.-]/g, '?');
const fail = (field: string, why: string): Result => ({ ok: false, error: `${safe(field)}: ${why}` });

export function validateTheme(input: unknown): Result {
  if (!isRecord(input)) return fail('theme', 'must be an object');
  for (const key of Object.keys(input)) if (!ROOT_KEYS.has(key)) return fail(key, 'unknown field');

  if (input.$schema !== undefined && (typeof input.$schema !== 'string' || input.$schema.length > MAX_MEDIA_PATH)) return fail('schema', 'must be a URL');
  const { name, label, version, tokens = {}, transition, backgrounds = {}, layouts = {} } = input;
  const parent = input.extends ?? null;

  if (typeof name !== 'string' || !NAME.test(name)) return fail('name', 'use only lowercase letters, digits and hyphens (up to 40)');
  if (typeof label !== 'string' || label.length === 0 || label.length > 60) return fail('label', 'text of 1 to 60 characters');
  if (version !== 1) return fail('version', 'only version 1 is supported');
  if (parent !== null && (typeof parent !== 'string' || !NAME.test(parent))) return fail('extends', 'invalid theme name');
  if (transition !== undefined && !TRANSITIONS.includes(transition as Transition)) return fail('transition', `use one of ${TRANSITIONS.join(', ')}`);

  if (!isRecord(tokens)) return fail('tokens', 'must be an object');
  const cleanTokens: Record<string, string> = {};
  for (const [token, value] of Object.entries(tokens)) {
    if (!Object.hasOwn(TOKEN_KINDS, token)) return fail(`tokens.${token}`, 'unknown token');
    const kind = TOKEN_KINDS[token]!;
    if (typeof value !== 'string' || value.length > MAX_VALUE || !FORMAT[kind].test(value)) return fail(`tokens.${token}`, `value does not match the ${kind} format`);
    if (kind === 'weight' && Number(value) > 900) return fail(`tokens.${token}`, 'weight from 100 to 900');
    cleanTokens[token] = value;
  }

  if (!isRecord(backgrounds)) return fail('backgrounds', 'must be an object');
  const cleanBackgrounds: Record<string, string> = {};
  for (const [screen, path] of Object.entries(backgrounds)) {
    if (!SIMPLE.test(screen)) return fail(`backgrounds.${screen}`, 'invalid screen name');
    if (typeof path !== 'string' || !validMedia(path)) return fail(`backgrounds.${screen}`, 'media path not allowed');
    cleanBackgrounds[screen] = path;
  }

  if (!isRecord(layouts)) return fail('layouts', 'must be an object');
  const cleanLayouts: Record<string, string> = {};
  for (const [screen, layout] of Object.entries(layouts)) {
    if (!SIMPLE.test(screen) || typeof layout !== 'string' || !SIMPLE.test(layout)) return fail(`layouts.${screen}`, 'invalid layout name');
    cleanLayouts[screen] = layout;
  }

  return {
    ok: true,
    theme: {
      name,
      label,
      version: 1,
      extends: parent,
      tokens: cleanTokens,
      ...(transition ? { transition: transition as Transition } : {}),
      backgrounds: cleanBackgrounds,
      layouts: cleanLayouts,
    },
  };
}
