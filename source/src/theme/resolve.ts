import { OPTIONAL_TOKENS, TOKEN_KINDS, type ThemeManifest, type Transition } from './validate';

export interface ResolvedTheme {
  name: string;
  label: string;
  tokens: Record<string, string>;
  transition: Transition;
  backgrounds: Record<string, { theme: string; path: string }>;
}

const MAX_DEPTH = 3;

type Result = { ok: true; theme: ResolvedTheme } | { ok: false; error: string };

export function resolveTheme(name: string, themes: Map<string, ThemeManifest>): Result {
  const chain: ThemeManifest[] = [];
  const seen = new Set<string>();
  for (let current: string | null = name; current !== null; ) {
    if (seen.has(current)) return { ok: false, error: `extends: cycle at "${current}"` };
    seen.add(current);
    const manifest = themes.get(current);
    if (!manifest) return { ok: false, error: `theme "${current}" not found` };
    chain.push(manifest);
    if (chain.length > MAX_DEPTH) return { ok: false, error: `extends: depth above ${MAX_DEPTH}` };
    current = manifest.extends;
  }

  const own = chain[0]!;
  const resolved: ResolvedTheme = { name: own.name, label: own.label, tokens: Object.create(null), transition: 'fade', backgrounds: Object.create(null) };
  for (const manifest of chain.reverse()) {
    for (const [token, value] of Object.entries(manifest.tokens)) resolved.tokens[token] = value;
    if (manifest.transition) resolved.transition = manifest.transition;
    for (const [screen, path] of Object.entries(manifest.backgrounds)) resolved.backgrounds[screen] = { theme: manifest.name, path };
  }

  const missing = Object.keys(TOKEN_KINDS).filter((token) => !OPTIONAL_TOKENS.has(token) && !Object.hasOwn(resolved.tokens, token));
  if (missing.length) return { ok: false, error: `missing tokens: ${missing.join(', ')}` };
  return { ok: true, theme: resolved };
}
