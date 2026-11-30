import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { inDemand, PositionIcons } from './Positions';

let root: HTMLElement;
beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});
const slots = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-pos-slot')];
const options = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-pos-option')].map((b) => b.getAttribute('aria-label'));

test('roles in demand: Fill always counts; the picker marks the ones of the queue', () => {
  expect(inDemand(['UTILITY'], 'FILL')).toBe(true);
  expect(inDemand(['UTILITY'], 'UTILITY')).toBe(true);
  expect(inDemand(['UTILITY'], 'TOP')).toBe(false);
  act(() => render(<PositionIcons first="TOP" second="MIDDLE" editable scarce={['UTILITY', 'JUNGLE']} />, root));
  act(() => slots()[0]!.click());
  expect(options()).toContain('Support · In demand');
  expect(options()).toContain('Jungle · In demand');
  expect(options()).toContain('Top');
  expect(root.querySelectorAll('.rlc-pos-option[data-scarce="true"]')).toHaveLength(2);
});

test('ranked: a primary outside the roles in demand leaves the secondary with only those', () => {
  act(() => render(<PositionIcons first="TOP" second="MIDDLE" editable scarce={['UTILITY', 'JUNGLE']} force />, root));
  act(() => slots()[1]!.click());
  expect(options()).toEqual(['Jungle · In demand', 'Support · In demand']);
});

test('ranked: a primary in demand drops the secondary; the chosen one in demand is marked', () => {
  act(() => render(<PositionIcons first="UTILITY" second="MIDDLE" editable scarce={['UTILITY']} force />, root));
  expect(slots()).toHaveLength(1);
  expect(slots()[0]!.dataset.scarce).toBe('true');
});

test('party of 5: primary position only', () => {
  render(<PositionIcons first="TOP" second="JUNGLE" editable={false} primaryOnly />, root);
  expect(root.querySelectorAll('.rlc-pos-slot')).toHaveLength(1);
  render(<PositionIcons first="TOP" second="JUNGLE" editable={false} />, root);
  expect(root.querySelectorAll('.rlc-pos-slot')).toHaveLength(2);
});
