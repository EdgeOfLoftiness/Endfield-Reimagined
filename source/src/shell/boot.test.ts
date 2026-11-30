import { afterEach, expect, test, vi } from 'vitest';
import { setLocale } from '../i18n';
import { BOOT_ID, BOOT_MAX_MS, bootStatus, hideBoot, showBoot } from './boot';

afterEach(() => {
  vi.useRealTimers();
  document.getElementById(BOOT_ID)?.remove();
});

test('loading screen: only one, swaps the text and fades out', () => {
  vi.useFakeTimers();
  setLocale('en_US');
  showBoot();
  showBoot();
  expect(document.querySelectorAll(`#${BOOT_ID}`)).toHaveLength(1);
  expect(document.querySelector('.rlc-boot-name')!.textContent).toBe('EndfieldReimagined');
  expect(document.querySelector(`#${BOOT_ID} style`)!.textContent).toContain('endfield/img/endfield-logo.png');
  expect(document.querySelector('.rlc-boot-status')!.textContent).toBe('Connecting to the client…');
  bootStatus('Loading your profile…');
  expect(document.querySelector('.rlc-boot-status')!.textContent).toBe('Loading your profile…');
  hideBoot();
  expect(document.getElementById(BOOT_ID)!.dataset.leaving).toBe('');
  vi.advanceTimersByTime(600);
  expect(document.getElementById(BOOT_ID)).toBeNull();
});

test('never traps the client: leaves on its own after the limit', () => {
  vi.useFakeTimers();
  showBoot();
  vi.advanceTimersByTime(BOOT_MAX_MS + 600);
  expect(document.getElementById(BOOT_ID)).toBeNull();
});
