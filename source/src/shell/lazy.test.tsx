import { render } from 'preact';
import { expect, test } from 'vitest';
import { lazyView } from './lazy';

const tick = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

test('shows the light fallback and then the screen; once loaded, renders directly', async () => {
  let resolve!: (c: (p: { name: string }) => preact.JSX.Element) => void;
  const View = lazyView<{ name: string }>(() => new Promise((r) => (resolve = r)));
  const root = document.body.appendChild(document.createElement('div'));
  render(<View name="Ahri" />, root);
  expect(root.querySelector('.rlc-lazy[aria-busy="true"]')).not.toBeNull();
  await tick();
  resolve(({ name }) => <p class="screen">{name}</p>);
  await tick();
  await tick();
  expect(root.querySelector('.screen')!.textContent).toBe('Ahri');
  render(null, root);
  render(<View name="Lux" />, root);
  expect(root.querySelector('.screen')!.textContent).toBe('Lux');
  render(null, root);
  root.remove();
});

test('preload downloads only once and a failure allows retrying', async () => {
  let calls = 0;
  const View = lazyView(() => (++calls === 1 ? Promise.reject(new Error('network')) : Promise.resolve(() => <i />)));
  await expect(View.preload()).rejects.toThrow('network');
  await View.preload();
  await View.preload();
  expect(calls).toBe(2);
});

test('a failed download (chunk deleted by an update) shows a notice on screen instead of taking the layer down', async () => {
  const View = lazyView(() => Promise.reject(new TypeError('Failed to fetch dynamically imported module')));
  const root = document.body.appendChild(document.createElement('div'));
  render(<View />, root);
  await tick();
  await tick();
  expect(root.querySelector('.rlc-lazy[data-failed="true"]')).not.toBeNull();
  expect(root.querySelector('.rlc-lazy button')).not.toBeNull();
  render(null, root);
  root.remove();
});
