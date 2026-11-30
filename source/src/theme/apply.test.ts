import { expect, test } from 'vitest';
import { applyTheme, cssVar, mediaUrl } from './apply';
import type { ResolvedTheme } from './resolve';

const theme = (backgrounds: ResolvedTheme['backgrounds'] = {}): ResolvedTheme => ({ name: 'glass', label: 'Glass', tokens: { 'color.bg': '#0b1020', 'color.textMuted': '#ccc' }, transition: 'wipe', backgrounds });

test('cssVar replaces dots with hyphens and adds the prefix', () => {
  expect(cssVar('color.textMuted')).toBe('--rlc-color-textMuted');
});

test('applyTheme writes variables, name and transition on the element', () => {
  const el = document.createElement('div');
  applyTheme(el, theme());
  expect(el.style.getPropertyValue('--rlc-color-bg')).toBe('#0b1020');
  expect(el.dataset.theme).toBe('glass');
  expect(el.dataset.transition).toBe('wipe');
});

test('applyTheme removes variables from the previous theme that the new one does not define', () => {
  const el = document.createElement('div');
  applyTheme(el, theme());
  applyTheme(el, { ...theme(), tokens: { 'color.bg': '#fff' } });
  expect(el.style.getPropertyValue('--rlc-color-bg')).toBe('#fff');
  expect(el.style.getPropertyValue('--rlc-color-textMuted')).toBe('');
});

test('mediaUrl uses the screen background, falls back to the default and resolves relative to the owning theme folder', () => {
  const t = theme({ default: { theme: 'glass', path: 'media/a.png' }, home: { theme: 'child', path: 'h.webm' } });
  expect(mediaUrl(t, 'home', 'https://plugins/ReimaginedLC/')).toBe('https://plugins/ReimaginedLC/themes/child/h.webm');
  expect(mediaUrl(t, 'lobby', 'https://plugins/ReimaginedLC/')).toBe('https://plugins/ReimaginedLC/themes/glass/media/a.png');
});

test('mediaUrl returns the client URL as is and null when there is no background', () => {
  expect(mediaUrl(theme({ default: { theme: 'glass', path: '/fe/lol-static-assets/a.jpg' } }), 'home', 'https://x/')).toBe('/fe/lol-static-assets/a.jpg');
  expect(mediaUrl(theme({ default: { theme: 'glass', path: '' } }), 'home', 'https://x/')).toBeNull();
  expect(mediaUrl(theme(), 'home', 'https://x/')).toBeNull();
});

test('V7: mediaUrl ignores inherited keys', () => {
  const base = 'https://x/';
  expect(mediaUrl(theme(), 'constructor', base)).toBeNull();
  expect(mediaUrl(theme({ default: { theme: 'glass', path: 'a.png' } }), 'toString', base)).toBe('https://x/themes/glass/a.png');
  expect(mediaUrl(theme(), '__proto__', base)).toBeNull();
});

test('V7: a base with and without a trailing slash gives the same URL', () => {
  const t = theme({ default: { theme: 'glass', path: 'media/a.png' } });
  expect(mediaUrl(t, 'home', 'https://plugins/ReimaginedLC')).toBe('https://plugins/ReimaginedLC/themes/glass/media/a.png');
  expect(mediaUrl(t, 'home', 'https://plugins/ReimaginedLC/')).toBe('https://plugins/ReimaginedLC/themes/glass/media/a.png');
});

test('V7: applyTheme works with prototype-less tokens', () => {
  const el = document.createElement('div');
  applyTheme(el, { ...theme(), tokens: Object.assign(Object.create(null), { 'color.bg': '#fff' }) });
  expect(el.style.getPropertyValue('--rlc-color-bg')).toBe('#fff');
});
