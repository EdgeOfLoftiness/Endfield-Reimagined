import { signal } from '@preact/signals';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { clearExtensions, registerExtension, startServices } from './extensions';
import { setLocale } from './i18n';
import { Settings } from './screens/settings/Settings';
import { fakeLcu, fakeThemes } from './test/fixtures';

let root: HTMLElement;
beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]', { status: 200 })));
});
afterEach(() => {
  render(null, root);
  root.remove();
  clearExtensions();
  vi.unstubAllGlobals();
});

const tab = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-tabs-text button')].find((b) => b.textContent === text);
const themes = () => fakeThemes(signal({ name: 'glass', label: 'Glass', tokens: {}, transition: 'wipe', backgrounds: {} }), [{ name: 'glass', label: 'Glass' }], vi.fn());

test('without an extension nothing changes: no Extras tab', () => {
  act(() => render(<Settings lcu={fakeLcu()} themes={themes()} />, root));
  expect(tab('Extras')).toBeUndefined();
});

test('a registered settings tab appears and renders the extension\'s content', () => {
  registerExtension({ settingsTabs: [{ id: 'extras', label: () => 'Extras', render: () => <p class="stub-extras">ok</p> }] });
  act(() => render(<Settings lcu={fakeLcu()} themes={themes()} />, root));
  act(() => tab('Extras')!.click());
  expect(root.querySelector('.stub-extras')).not.toBeNull();
});

test('registered services receive the LCU on start', () => {
  const service = vi.fn();
  registerExtension({ services: [service] });
  const lcu = fakeLcu();
  startServices(lcu);
  expect(service).toHaveBeenCalledWith(lcu);
});
