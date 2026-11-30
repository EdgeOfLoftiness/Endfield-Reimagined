import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { t, type TextKey } from '../../i18n';
import type { Lcu } from '../../lcu';
import { request } from '../../lcu/request';
import { chooseAvailability } from '../../plugins/appearOffline';
import type { LolChatFriendRequestResource } from '../../lcu/types';
import { readSetting, writeSetting } from '../../shell/storage';
import { useAction } from '../../ui/useAction';

const REQUESTS = '/lol-chat/v2/friend-requests';
const FOLDERS = 'rlc.friendFolders';

const savedFolders = (): Record<string, boolean> => {
  const v = readSetting<unknown>(FOLDERS, {});
  return typeof v === 'object' && v !== null ? (v as Record<string, boolean>) : {};
};

export function Folder({ id, title, count, auto, forceOpen = false, menu, children }: { id: string; title: string; count: string; auto: boolean; forceOpen?: boolean; menu?: ComponentChildren; children: () => ComponentChildren }) {
  const [saved, setSaved] = useState<boolean | undefined>(() => savedFolders()[id]);
  const open = forceOpen || (saved ?? auto);
  const toggle = () => {
    setSaved(!open);
    writeSetting(FOLDERS, { ...savedFolders(), [id]: !open });
  };
  return (
    <section class="rlc-rc-group" data-open={open ? 'true' : undefined}>
      <div
        class="rlc-rc-group-head"
        onContextMenu={(e) => {
          const more = e.currentTarget.querySelector<HTMLButtonElement>('.rlc-col-menu');
          if (!more) return;
          e.preventDefault();
          more.click();
        }}
      >
        {menu}
        <button type="button" class="rlc-rc-row rlc-rc-group-title" aria-expanded={open} onClick={toggle}>
        <span class="rlc-rc-label">
          {title} <span class="rlc-rc-count">{count}</span>
        </span>
        <span class="rlc-rc-cell" aria-hidden="true">
          <svg viewBox="0 0 12 12" width="10" height="10">
            <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
      </button>
      </div>
      {open ? children() : null}
    </section>
  );
}

export function FriendRequests({ lcu }: { lcu: Lcu }) {
  const list = lcu.friendRequests.value.data ?? [];
  if (!list.length) return null;
  return (
    <Folder id="requests" title={t('friendRequests')} count={String(list.length)} auto>
      {() => list.map((r) => <RequestRow key={r.puuid} request={r} />)}
    </Folder>
  );
}

function RequestRow({ request: r }: { request: LolChatFriendRequestResource }) {
  const url = `${REQUESTS}/${encodeURIComponent(r.puuid)}`;
  const accept = useAction(() => request('PUT', url, { direction: 'both' }));
  const remove = useAction(() => request('DELETE', url));
  const busy = accept.pending || remove.pending;
  return (
    <div class="rlc-req">
      <span class="rlc-rc-fname">
        {r.gameName}
        {r.tagLine ? <small> #{r.tagLine}</small> : null}
      </span>
      {String(r.direction) === 'in' ? (
        <>
          <button type="button" class="rlc-button" data-variant="pill" disabled={busy} onClick={() => accept.run()}>
            {t('accept')}
          </button>
          <button type="button" class="rlc-button" data-variant="pill" disabled={busy} onClick={() => remove.run()}>
            {t('decline')}
          </button>
        </>
      ) : (
        <button type="button" class="rlc-button" data-variant="pill" disabled={busy} onClick={() => remove.run()}>
          {t('cancel')}
        </button>
      )}
    </div>
  );
}

export function parseRiotId(text: string): { gameName: string; tagLine: string } | null {
  const m = /^(.+)#([^#]+)$/.exec(text.trim());
  if (!m) return null;
  const gameName = m[1]!.trim();
  const tagLine = m[2]!.trim();
  return gameName && tagLine ? { gameName, tagLine } : null;
}

export function AddFriend({ onDone }: { onDone?: () => void }) {
  const [value, setValue] = useState('');
  const id = parseRiotId(value);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => void (onDone && input.current?.focus()), []);
  const send = useAction(async () => {
    await request('POST', REQUESTS, { ...id!, direction: 'out' });
    setValue('');
    onDone?.();
  });
  return (
    <div class="rlc-add-friend">
      <input
        class="rlc-input"
        placeholder={t('addFriendHint')}
        aria-label={t('addFriendHint')}
        value={value}
        maxLength={40}
        ref={input}
        onInput={(e) => setValue(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && id && !send.pending) send.run();
          if (e.key === 'Escape') onDone?.();
        }}
      />
      <button type="button" class="rlc-button" data-variant="pill" disabled={!id || send.pending} onClick={() => send.run()}>
        {t('addFriend')}
      </button>
    </div>
  );
}

const AVAILABILITY: Array<[string, TextKey]> = [
  ['chat', 'statusOnline'],
  ['away', 'statusAway'],
  ['dnd', 'statusDnd'],
  ['mobile', 'statusMobile'],
  ['offline', 'statusInvisible'],
];

export function StatusEditor({ lcu }: { lcu: Lcu }) {
  const me = lcu.chatMe.value.data;
  const [message, setMessage] = useState(me?.statusMessage ?? '');
  const sent = useRef<string | null>(null);
  useEffect(() => {
    setMessage(me?.statusMessage ?? '');
    sent.current = null;
  }, [me?.statusMessage]);
  const put = (body: Record<string, string>) => request('PUT', '/lol-chat/v1/me', body);
  const saveAvailability = useAction((body: { availability: string }) => chooseAvailability(body.availability));
  const saveMessage = useAction(put);
  const availability = AVAILABILITY.some(([a]) => a === me?.availability) ? me!.availability : 'chat';
  const commit = () => {
    const text = message.trim();
    if (text === (sent.current ?? me?.statusMessage ?? '')) return;
    sent.current = text;
    saveMessage.run({ statusMessage: text });
  };
  return (
    <div class="rlc-status">
      <label class="rlc-status-avail" data-avail={availability}>
        <i aria-hidden="true" />
        <select aria-label={t('statusOnline')} value={availability} onChange={(e) => saveAvailability.run({ availability: e.currentTarget.value })}>
          {AVAILABILITY.map(([value, label]) => (
            <option key={value} value={value}>
              {t(label)}
            </option>
          ))}
        </select>
      </label>
      <input
        class="rlc-status-msg"
        aria-label={t('statusMessage')}
        placeholder={t('statusMessage')}
        value={message}
        maxLength={100}
        onInput={(e) => setMessage(e.currentTarget.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            commit();
            e.currentTarget.blur();
          }
          if (e.key === 'Escape') {
            sent.current = message.trim();
            setMessage(me?.statusMessage ?? '');
            e.currentTarget.blur();
          }
        }}
      />
    </div>
  );
}
