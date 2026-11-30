import { expect, test } from 'vitest';
import { clientLocale, setLocale, t } from './index';

test('any client locale shows the English texts', () => {
  for (const locale of ['en_US', 'pt_BR', 'ko_KR']) {
    setLocale(locale);
    expect(clientLocale()).toBe(locale);
    expect(t('play')).toBe('Play');
  }
});
