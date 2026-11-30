import { expect, test } from 'vitest';
import en from './en-US.json';

test('en-US has no empty texts', () => {
  const empty = Object.entries(en).filter(([, v]) => typeof v !== 'string' || !v.trim());
  expect(empty).toEqual([]);
});
