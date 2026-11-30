import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { reportBody, ReportDialog } from './Report';

afterEach(() => vi.unstubAllGlobals());
const target = { puuid: 'p-zack', summonerId: 42, name: 'Zack' };

test('the report goes in the client format: categories, comment, summonerId and puuid', () => {
  expect(reportBody(9, target, ['VERBAL_ABUSE'], '  rude  ')).toEqual({ comment: 'rude', gameId: 9, categories: ['VERBAL_ABUSE'], offenderSummonerId: 42, offenderPuuid: 'p-zack' });
});

test('send only with a category checked', async () => {
  setLocale('en_US');
  const f = vi.fn(async (_u: string, _i?: RequestInit) => new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', f);
  const onSent = vi.fn();
  const root = document.body.appendChild(document.createElement('div'));
  act(() => render(<ReportDialog gameId={9} target={target} onSent={onSent} onClose={() => {}} />, root));
  const send = () => [...root.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === 'Send report')!;
  expect(send().disabled).toBe(true);
  const box = [...root.querySelectorAll('label')].find((l) => l.textContent === 'Verbal abuse')!.querySelector('input')!;
  act(() => box.click());
  expect(send().disabled).toBe(false);
  await act(async () => send().click());
  await act(async () => void (await new Promise((r) => setTimeout(r, 0))));
  const call = f.mock.calls.find((c) => c[0] === '/lol-player-report-sender/v1/end-of-game-reports')!;
  expect(JSON.parse(String(call[1]!.body)).categories).toEqual(['VERBAL_ABUSE']);
  expect(onSent).toHaveBeenCalled();
  render(null, root);
  root.remove();
});
