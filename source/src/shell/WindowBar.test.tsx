import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../i18n';
import { Confirm } from './overlays/Confirm';
import { WindowBar } from './WindowBar';

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});

const button = (label: string) => root.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;

test('minimize calls ux-minimize', () => {
  act(() => render(<WindowBar onClose={() => {}} />, root));
  expect(root.querySelector('.rlc-windowbar')).not.toBeNull();
  act(() => button('Minimize').click());
  expect(fetchMock).toHaveBeenCalledWith('/riotclient/ux-minimize', { method: 'POST' });
});

test('close only notifies the shell, without calling the LCU', () => {
  const onClose = vi.fn();
  act(() => render(<WindowBar onClose={onClose} />, root));
  act(() => button('Close').click());
  expect(onClose).toHaveBeenCalledOnce();
  expect(fetchMock).not.toHaveBeenCalled();
});

test('Confirm: confirm, cancel and Escape', () => {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  act(() => render(<Confirm message="Close League of Legends?" confirmLabel="Close" onConfirm={onConfirm} onCancel={onCancel} />, root));
  expect(root.querySelector('[role="dialog"]')!.textContent).toContain('Close League of Legends?');
  expect(document.activeElement?.textContent).toBe('Cancel');
  const [confirm, cancel] = root.querySelectorAll<HTMLButtonElement>('.rlc-dialog button');
  act(() => confirm!.click());
  act(() => cancel!.click());
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(onConfirm).toHaveBeenCalledOnce();
  expect(onCancel).toHaveBeenCalledTimes(2);
});

test("fullscreen: button between minimize and close toggles the document's fullscreen", () => {
  const req = vi.fn(async () => {});
  document.documentElement.requestFullscreen = req as never;
  act(() => render(<WindowBar onClose={() => {}} fullscreen />, root));
  const labels = [...root.querySelectorAll('.rlc-winbtns button')].map((b) => b.getAttribute('aria-label'));
  expect(labels).toEqual(['Minimize', 'Full screen', 'Close']);
  act(() => button('Full screen').click());
  expect(req).toHaveBeenCalled();
});

test('without the fullscreen option: only minimize and close', () => {
  act(() => render(<WindowBar onClose={() => {}} />, root));
  expect([...root.querySelectorAll('.rlc-winbtns button')].map((b) => b.getAttribute('aria-label'))).toEqual(['Minimize', 'Close']);
});
