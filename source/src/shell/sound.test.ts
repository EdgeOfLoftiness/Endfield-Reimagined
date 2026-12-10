import { expect, test } from 'vitest';
import { musicState } from '../endfield/backgroundMusic';
import { clickSound, homeMusicVolume, musicHeld, sfxVolume } from './sound';

const el = (html: string) => {
  const host = document.createElement('div');
  host.innerHTML = html;
  return host.firstElementChild!.querySelector('span') ?? host.firstElementChild!;
};

test('click: primary plays confirm, tabs and chips play tab, the rest a plain click; disabled plays nothing', () => {
  expect(clickSound(el('<button data-variant="primary"><span>Play</span></button>'))).toBe('confirm');
  expect(clickSound(el('<button role="tab">Skins</button>'))).toBe('tab');
  expect(clickSound(el('<button class="rlc-queue-chip">Normal</button>'))).toBe('tab');
  expect(clickSound(el('<button>Back</button>'))).toBe('click');
  expect(clickSound(el('<button disabled>Back</button>'))).toBeNull();
  expect(clickSound(el('<div>text</div>'))).toBeNull();
});

test('home screen music follows the client sound: client music and ambience on, music volume', () => {
  const on = { masterSoundEnabled: true, musicEnabled: true, clientAmbienceMusicEnabled: true, musicVolume: 40 };
  expect(homeMusicVolume(on)).toBeCloseTo(0.4);
  expect(homeMusicVolume({ ...on, masterVolume: 50 })).toBeCloseTo(0.2);
  expect(homeMusicVolume({ ...on, musicEnabled: false })).toBe(0);
  expect(homeMusicVolume({ ...on, clientAmbienceMusicEnabled: false })).toBe(0);
  expect(homeMusicVolume({ ...on, masterSoundEnabled: false })).toBe(0);
  expect(homeMusicVolume(null)).toBe(0);
});

test('effects (clicks, message alert) follow the client sound: effects channel and master volume', () => {
  const on = { masterSoundEnabled: true, sfxEnabled: true, sfxVolume: 21 };
  expect(sfxVolume(on)).toBeCloseTo(0.21);
  expect(sfxVolume({ ...on, masterVolume: 50 })).toBeCloseTo(0.105);
  expect(sfxVolume({ ...on, sfxEnabled: false })).toBe(0);
  expect(sfxVolume({ ...on, masterSoundEnabled: false })).toBe(0);
  expect(sfxVolume({ ...on, musicEnabled: false })).toBeCloseTo(0.21);
  expect(sfxVolume(null)).toBe(0);
});

test('the background music pauses while a rank ceremony is on screen and comes back after it', () => {
  expect(musicHeld('profile', false, 1)).toBe(true);
  expect(musicHeld('profile', false, 0)).toBe(false);
  expect(musicHeld('home', true, 0)).toBe(true);
  expect(musicState({ visible: true, focused: true, phase: 'None', framed: musicHeld('postgame', false, 1), volume: 1 })).toBe('pause');
  expect(musicState({ visible: true, focused: true, phase: 'None', framed: musicHeld('postgame', false, 0), volume: 1 })).toBe('play');
});
