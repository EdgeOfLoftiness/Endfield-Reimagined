import { afterEach, expect, test } from 'vitest';
import { setAssetBase } from '../endfield/assets';
import { crestUrl } from './Rank';

afterEach(() => setAssetBase(''));

test('crests are the bundled 2019 emblems', () => {
  setAssetBase('https://plugins/Endfield%20Reimagined/app/');
  expect(crestUrl('GOLD')).toBe('https://plugins/Endfield%20Reimagined/app/endfield/img/oldranks/assets/full%20crests/gold.webp');
  expect(crestUrl('EMERALD')).toBe('https://plugins/Endfield%20Reimagined/app/endfield/img/oldranks/assets/full%20crests/emerald.webp');
});
