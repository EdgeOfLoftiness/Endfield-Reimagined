import { signal } from '@preact/signals';
import { useEffect, useState } from 'preact/hooks';
import { t } from '../../i18n';
import type { Lcu } from '../../lcu';
import { request } from '../../lcu/request';
import { useSpeakers } from '../champselect/chatSeats';
import { mutedMessage, mutedPlayers } from '../champselect/muted';
import { ChatBody } from './Chat';

export interface RoomJoin {
  type: 'customGame' | 'championSelect' | 'postGame';
  password: string;
  mucJwtDto: { targetRegion?: string } & Record<string, unknown>;
}

const collapsed = new Set<string>();
export const roomChatOpen = signal(false);
const CLOSE_MS = 340;

export function ContextChat({ lcu, roomId, join, kind, hidden = false }: { lcu: Lcu; roomId: string | null | undefined; join?: RoomJoin; kind?: RoomJoin['type']; hidden?: boolean }) {
  const [open, setOpen] = useState(() => !roomId || !collapsed.has(roomId));
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    if (!closing) return;
    const id = setTimeout(() => setClosing(false), CLOSE_MS);
    return () => clearTimeout(id);
  }, [closing]);
  const toggle = () => {
    if (roomId && open) collapsed.add(roomId);
    else if (roomId) collapsed.delete(roomId);
    setClosing(open);
    setOpen(!open);
  };
  const conversation = roomId ? lcu.conversations.value.data?.find((c) => c.id.startsWith(roomId)) : undefined;
  const missing = !!roomId && !!join?.password && lcu.conversations.value.status === 'ready' && !conversation;
  useEffect(() => {
    if (!missing) return;
    void request('POST', '/lol-chat/v1/conversations', { id: roomId, type: join!.type, password: join!.password, mucJwtDto: join!.mucJwtDto, targetRegion: join!.mucJwtDto.targetRegion })
      .then(() => lcu.conversations.refresh())
      .catch(() => {});
  }, [missing, roomId]);
  const inSelect = (kind ?? join?.type) === 'championSelect';
  const speaker = useSpeakers(lcu, inSelect);
  const muted = inSelect && mutedPlayers.value.length > 0;
  const shown = !!conversation && open && !hidden;
  useEffect(() => {
    roomChatOpen.value = shown;
    return () => void (roomChatOpen.value = false);
  }, [shown]);
  if (!conversation) return null;
  const unread = conversation.unreadMessageCount ?? 0;
  return (
    <section class="rlc-ctx" data-open={open ? 'true' : undefined} data-hidden={hidden ? 'true' : undefined} aria-hidden={hidden ? 'true' : undefined}>
      <button type="button" class="rlc-ctx-toggle" aria-expanded={open} onClick={toggle}>
        {t('roomChat')}
        {!open && unread > 0 ? <span class="rlc-ctx-count">{unread}</span> : null}
        <span class="rlc-ctx-caret" aria-hidden="true" />
      </button>
      {open || closing ? <ChatBody lcu={lcu} conversationId={conversation.id} compact speaker={speaker} hide={muted ? mutedMessage : undefined} /> : null}
    </section>
  );
}
