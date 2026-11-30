import { afterEach, expect, test } from 'vitest';
import { gameSettingInfo } from './gameSettings';
import { mountSkin, skinCss, SKIN_SCOPE } from './skin';

afterEach(() => document.getElementById('ef-skin')?.remove());

test('the skin joins every part in order, scoped to the Endfield theme, with asset URLs resolved', () => {
  const css = skinCss((path) => `https://app/endfield/${path}`);
  expect(css).not.toContain('$R');
  expect(css).toContain(`${SKIN_SCOPE} .rlc-lobby`);
  expect(css).toContain("url('https://app/endfield/fonts/urbanist-latin-wght-normal.woff2')");
  expect(css).toContain('url("https://app/endfield/img/banners/ef-xaihi.jpg")');
  expect(css).not.toMatch(/url\(['"]?(fonts|img)\//);
  expect(css.indexOf('@font-face')).toBeLessThan(css.indexOf('.ef-pg-report'));
  expect(css).not.toContain('/*');
});

test('mounting the skin adds one style after the app styles and reuses it', () => {
  const app = document.head.appendChild(document.createElement('style'));
  const first = mountSkin();
  expect(first.id).toBe('ef-skin');
  expect(app.nextElementSibling).toBe(first);
  expect(mountSkin()).toBe(first);
  expect(document.querySelectorAll('#ef-skin')).toHaveLength(1);
  app.remove();
});

test('game settings carry readable names, options and slider scales', () => {
  expect(gameSettingInfo('ThemeMusic')).toMatchObject({ name: "Summoner's Rift music", options: [[0, 'Updated'], [1, 'Classic']] });
  expect(gameSettingInfo('GameMouseSpeed')!.slider!.text(10)).toBe('50%');
  expect(gameSettingInfo('MinimapScale')!.slider!.max(1.17)).toBe(1.17);
  expect(gameSettingInfo('NotASetting')).toBeUndefined();
});
