import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const ALL = () => ['src/ui/styles.css', ...readdirSync('src/ui/css').map((f) => `src/ui/css/${f}`)].map((f) => readFileSync(f, 'utf8')).join('\n');

test('styles.css has no literal color outside var(--rlc-*, fallback)', () => {
  const css = ALL().replace(/\/\*[\s\S]*?\*\//g, '');
  const offenders = css
    .split('\n')
    .flatMap((line) => line.split(';'))
    .filter((decl) => /#[0-9a-f]{3,8}\b|rgba?\(/i.test(decl) && !/var\(--rlc-[\w-]+,/.test(decl));
  expect(offenders).toEqual([]);
});

test('styles.css does not depend on :has() (project rule for the client\'s Chromium)', () => {
  expect(ALL()).not.toContain(':has(');
});

test('the Pengu Loader menu (Ctrl+K) opens above the layer, not hidden behind it', () => {
  const css = ALL();
  const z = (sel: string) => Number(new RegExp(`(?:^|\\n)${sel} \\{[^}]*z-index: (\\d+)`).exec(css)?.[1]);
  const pengu = /(?:^|\n)#pengu-root \{([^}]*)\}/.exec(css)?.[1] ?? '';
  expect(pengu).toMatch(/position: relative/);
  expect(z('#pengu-root')).toBeGreaterThan(z('#rlc-root'));
});

test('scrollbars: the thumb stays away from the content (transparent inner border), in every scrolling area', () => {
  const css = ALL();
  const rule = (sel: string) => new RegExp(`#rlc-root ${sel.replace(/[.[\]:]/g, '\$&')} \{([^}]*)\}`).exec(css)?.[1] ?? '';
  expect(rule('::-webkit-scrollbar-thumb')).toContain('background-clip: padding-box');
  const gapY = Number(/border-left: (\d+)px solid transparent/.exec(rule('::-webkit-scrollbar-thumb:vertical'))?.[1]);
  const gapX = Number(/border-top: (\d+)px solid transparent/.exec(rule('::-webkit-scrollbar-thumb:horizontal'))?.[1]);
  expect(gapY).toBeGreaterThanOrEqual(4);
  expect(gapX).toBeGreaterThanOrEqual(4);
  expect(rule('::-webkit-scrollbar')).toContain(`width: ${8 + gapY}px; height: ${8 + gapX}px;`);
});

test('rune editor: the top (with the page list) sits above the tree columns', () => {
  const css = ALL();
  expect(css).toMatch(/\.rlc-re > :not\(\.rlc-re-art\):not\(\.rlc-re-tip\):not\(\.rlc-veil\):not\(\.rlc-re-top\) \{ position: relative; z-index: 1; \}/);
  const top = /#rlc-root \.rlc-re > \.rlc-re-top \{[^}]*z-index: (\d+)/.exec(css);
  expect(Number(top?.[1])).toBeGreaterThan(1);
});

test('Riot site tab (patch notes, Worlds) fills the whole Home area, frameless, like the client panel', () => {
  const rule = /#rlc-root \.rlc-feat-embed \{([^}]*)\}/.exec(ALL())?.[1] ?? '';
  expect(rule).toContain('inset: 0');
  expect(rule).toContain('border: 0');
  expect(rule).not.toMatch(/left: \d|top: \d/);
});

test('home: tabs and title in one column; the tab list scrolls in the leftover space, without covering the title', () => {
  const rule = (sel: string) => new RegExp(`#rlc-root ${sel.replace(/\./g, '\.')} \{([^}]*)\}`).exec(ALL())?.[1] ?? '';
  expect(rule('.rlc-feat-side')).toMatch(/top: \d+px; bottom: \d+px; display: flex; flex-direction: column/);
  expect(rule('.rlc-feat-tabs')).toContain('overflow-y: auto');
  expect(rule('.rlc-feat-tabs')).toContain('min-height: 0');
  expect(rule('.rlc-feat-tabs')).not.toContain('position: absolute');
  expect(rule('.rlc-feat-info')).toContain('flex-shrink: 0');
});

test('select card: no menu-specific rule inside it (the menu opens free on the screen)', () => {
  expect(ALL()).not.toContain('.rlc-cs-cell .rlc-menu');
});

test('post-game: Leave and Replay sit on the right, away from the room chat corner', () => {
  const rule = /#rlc-root \.rlc-pg-actions \{([^}]*)\}/.exec(ALL())?.[1] ?? '';
  expect(rule).toContain('right: 32px');
  expect(rule).not.toMatch(/left:/);
  expect(rule).toContain('justify-content: flex-end');
});

test('lobby: with the room chat open, the first two slots move up (animated); so does the empty one in a custom room', () => {
  const css = ALL();
  expect(css).toContain(".rlc-app[data-screen='lobby'][data-room-chat='open'] .rlc-stage:not([data-band='blue']) > .rlc-col:first-child:not([data-empty='true']) { padding-bottom: 292px; }");
  expect(css).toContain(".rlc-app[data-screen='lobby'][data-room-chat='open'] .rlc-stage[data-band='red'] > .rlc-col:first-child[data-empty='true'] { padding-bottom: 320px; }");
  expect(css).toContain(".rlc-app[data-screen='lobby'][data-room-chat='open'] .rlc-stage:not([data-band]) > .rlc-col:nth-child(2):not([data-empty='true']) { padding-bottom: 292px; }");
  expect(css).toContain(".rlc-app[data-screen='lobby'] .rlc-stage > .rlc-col:nth-child(-n + 2) { transition: padding-bottom");
});

test('friends drawer: when open it goes over the modes sheet, but stays below floating menus and notices', () => {
  const css = ALL();
  const z = (sel: string) => {
    const start = css.indexOf(`#rlc-root ${sel} {`);
    return Number(/z-index: (\d+)/.exec(css.slice(start, css.indexOf('}', start)))![1]);
  };
  expect(z('.rlc-rc')).toBeGreaterThan(z('.rlc-modes'));
  expect(z('.rlc-rc')).toBeLessThan(z('.rlc-menu-backdrop[data-floating]'));
  expect(z('.rlc-rc')).toBeLessThan(z('.rlc-veil'));
  for (const sel of ['.rlc-winbtns']) {
    const gap = new RegExp(`#rlc-root \\.rlc-app \\${sel} \\{ right: calc\\(var\\(--rlc-social-w\\) \\+ (\\d+)px\\); \\}`).exec(css);
    expect(Number(gap?.[1]), sel).toBeGreaterThanOrEqual(12);
  }
});

test('mastery: search and sort orders on a single line; the level is not clipped by the portrait circle', () => {
  const rule = (sel: string) => new RegExp(`#rlc-root ${sel.replace(/\./g, '\.')} \{([^}]*)\}`).exec(ALL())?.[1] ?? '';
  expect(rule('.rlc-ms .rlc-chip-row')).toContain('max-width: none');
  expect(rule('.rlc-ms .rlc-chip-row')).toContain('flex-wrap: nowrap');
  expect(rule('.rlc-ms-ring')).not.toContain('overflow: hidden');
  expect(rule('.rlc-ms-ring img')).toContain('border-radius: 50%');
});

test('history: the queue menu pill slides (transition) to the option set in --i', () => {
  const pill = /#rlc-root \.rlc-pf-menu-pill \{([^}]*)\}/.exec(ALL())?.[1] ?? '';
  expect(pill).toContain('position: absolute');
  expect(pill).toMatch(/transform: translateY\(calc\(var\(--i, 0\) \* 32px\)\)/);
  expect(pill).toMatch(/transition: transform/);
});

test('store: the drawer X sits below the window buttons; card names take up to two lines; Your Shop has no stretched card', () => {
  const css = ALL();
  const rule = (sel: string) => new RegExp(`#rlc-root ${sel.replace(/[.[\]]/g, '\$&')} \{([^}]*)\}`).exec(css)?.[1] ?? '';
  expect(Number(/top: (\d+)px/.exec(rule('.rlc-sto-x'))?.[1])).toBeGreaterThanOrEqual(44);
  expect(rule('.rlc-sto-info b')).toContain('-webkit-line-clamp: 2');
  expect(rule('.rlc-sto-ys')).toContain('align-content: start');
});

test('store: the banner View button sits above the carousel dots, without touching them', () => {
  const css = ALL();
  const go = /#rlc-root \.rlc-sto-hero \.rlc-sto-hero-go \{([^}]*)\}/.exec(css)?.[1] ?? '';
  const dots = /#rlc-root \.rlc-sto-dots \{ position: absolute;([^}]*)\}/.exec(css)?.[1] ?? '';
  const bottom = (r: string) => Number(/bottom: (\d+)px/.exec(r)?.[1]);
  expect(bottom(go)).toBeGreaterThanOrEqual(bottom(dots) + 4 + 10);
});

test('collection tiles stay cheap for the GPU: no backdrop blur or transform on the repeated tile parts, no lift on hover', () => {
  const css = readFileSync('src/ui/css/collection.css', 'utf8');
  const rule = (selector: string) => css.split('\n').filter((l) => l.startsWith(`#rlc-root ${selector} {`) || l.startsWith(`#rlc-root ${selector},`)).join('\n');
  for (const part of ['.rlc-vt-tile', '.rlc-vt-pill', '.rlc-vt-name']) {
    expect(rule(part)).not.toMatch(/backdrop-filter|will-change/);
  }
  expect(rule('.rlc-vt-pill')).not.toMatch(/transform/);
  expect(rule('.rlc-vt-tile:hover')).not.toMatch(/transform/);
  const skin = readFileSync('src/endfield/css/60-views.css', 'utf8');
  expect(skin.split('{')[0]).toContain('.rlc-vt-drawer');
});

test('layer sizes follow the layer, not the window: no vw/vh (the window keeps 1280 × 720 at any client size)', () => {
  const css = [ALL(), ...readdirSync('src/endfield/css').map((f) => readFileSync(`src/endfield/css/${f}`, 'utf8'))].join('\n');
  expect(css.match(/[\d.]v(?:w|h|min|max)\b/g) ?? []).toEqual([]);
  expect(/(?:^|\n)#rlc-root \{([^}]*)\}/.exec(css)?.[1]).toMatch(/transform-origin: 0 0;[\s\S]*container-type: size;/);
});

test('room chat grows with the screen: in the lobby its height is the free space above the cards, in post-game a full-height side panel that moves the report over', () => {
  const lobby = readFileSync('src/endfield/css/40-lobby.css', 'utf8');
  expect(lobby).toContain('.rlc-ctx[data-open=true] { height: clamp(200px, calc(100cqh - 522px), 640px); max-height: none; }');
  expect(lobby).toContain('width: clamp(300px, 26cqw, 460px);');
  const css = ALL();
  expect(css).toContain("#rlc-root .rlc-app[data-screen='postgame'] .rlc-ctx[data-open='true'] { height: calc(100cqh - 96px); }");
  expect(css).toContain("#rlc-root .rlc-app[data-screen='postgame'][data-room-chat='open'] .rlc-pg-scroll { padding-left: calc(var(--rlc-ctx-w) + 40px); }");
  expect(css).toMatch(/\.rlc-chat-msg small \{ position: absolute;[^}]*opacity: 0;/);
  expect(css).toContain('#rlc-root .rlc-chat-msg:hover small { opacity: 1; }');
});
