import { useEffect, useState } from 'preact/hooks';
import { request } from '../../lcu/request';
import { getJson } from '../../screens/profile/data';
import { profileIcon, two } from '../format';
import { useWalls, wallThumb } from '../walls';
import { Scan } from './Dossier';
import { profilePrefs, setProfilePrefs, type ProfilePrefs } from './prefs';

export type DrawerTab = 'bg' | 'icon' | 'file';

const TABS: Array<[DrawerTab, string]> = [
  ['bg', 'Background'],
  ['icon', 'Icon'],
  ['file', 'File'],
];

type SegKey = 'data' | 'games' | 'queue' | 'opgg' | 'ghost';
const SEGS: Array<[SegKey, string, Array<[string, string]>]> = [
  ['data', 'FIELD DATA', [['true', 'Show'], ['false', 'Hide']]],
  ['games', 'RANGE', [['10', 'Last 10'], ['20', 'Last 20']]],
  ['queue', 'QUEUES', [['all', 'All'], ['ranked', 'Ranked'], ['normal', 'Normal'], ['aram', 'ARAM']]],
  ['opgg', 'OP.GG DATA', [['true', 'On'], ['false', 'Off']]],
  ['ghost', 'GHOST TEXT', [['true', 'On'], ['false', 'Off']]],
];

const MAX_ICONS = 600;
const DIALOG = { role: 'dialog' } as Record<string, string>;

const parse = (v: string): ProfilePrefs[SegKey] => (v === 'true' ? true : v === 'false' ? false : /^\d+$/.test(v) ? Number(v) : (v as ProfilePrefs['queue']));

interface Icon {
  id: number;
  title: string;
}

function useOwnedIcons(active: boolean): Icon[] | null {
  const [icons, setIcons] = useState<Icon[] | null>(null);
  useEffect(() => {
    if (!active || icons) return;
    let live = true;
    void Promise.all([getJson<Array<{ itemId?: unknown }>>('/lol-inventory/v2/inventory/SUMMONER_ICON'), getJson<Array<{ id: number; title?: string }>>('/lol-game-data/assets/v1/summoner-icons.json')]).then(
      ([owned, meta]) => {
        if (!live) return;
        const titles = new Map((Array.isArray(meta) ? meta : []).map((m) => [m.id, m.title ?? '']));
        setIcons(
          (Array.isArray(owned) ? owned : [])
            .map((o) => o.itemId)
            .filter((id): id is number => Number.isInteger(id))
            .sort((a, b) => b - a)
            .map((id) => ({ id, title: titles.get(id) ?? `Icon ${id}` })),
        );
      },
    );
    return () => void (live = false);
  }, [active]);
  return icons;
}

export function CustomizeDrawer({ open, tab, onTab, onClose, icon, onIcon }: { open: boolean; tab: DrawerTab; onTab: (tab: DrawerTab) => void; onClose: () => void; icon: number; onIcon: (id: number) => void }) {
  const prefs = profilePrefs();
  const walls = useWalls();
  const icons = useOwnedIcons(open && tab === 'icon');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  const pickIcon = async (id: number) => {
    try {
      await request('PUT', '/lol-summoner/v1/current-summoner/icon', { profileIconId: id });
    } catch {
      window.Toast?.error('Icon: could not change it');
      return;
    }
    onIcon(id);
  };

  const q = query.trim().toLowerCase();
  const shown = icons ? (q ? icons.filter((i) => i.title.toLowerCase().includes(q) || String(i.id) === q) : icons).slice(0, MAX_ICONS) : null;

  return (
    <aside class="ef-pf-drawer" hidden={!open} {...DIALOG} aria-label="Customize">
      <header>
        <h3>
          CUSTOMIZE <small>OPERATOR FILE</small>
        </h3>
        <button type="button" class="ef-pf-x" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </header>
      <nav class="ef-pf-tabs">
        {TABS.map(([key, label]) => (
          <button key={key} type="button" data-tab={key} aria-current={tab === key ? 'page' : undefined} onClick={() => onTab(key)}>
            {label}
          </button>
        ))}
      </nav>
      <div class="ef-pf-body">
        <section data-pane="bg" hidden={tab !== 'bg'}>
          <div class="ef-pf-grid" data-kind="bg">
            <button type="button" class="ef-wp-tile" data-default="" aria-pressed={prefs.bg === null} onClick={() => setProfilePrefs({ bg: null })}>
              <span>SPLASH</span>
            </button>
            {walls.map((w, i) => (
              <button
                key={w.file}
                type="button"
                class="ef-wp-tile"
                data-file={w.file}
                title={`ART ${w.artist}`}
                style={{ backgroundImage: `url('${wallThumb(w.file)}')` }}
                aria-pressed={prefs.bg === w.file}
                onClick={() => setProfilePrefs({ bg: w.file })}
              >
                <span>{two(i + 1)}</span>
              </button>
            ))}
          </div>
        </section>
        <section data-pane="icon" hidden={tab !== 'icon'}>
          <input class="rlc-input ef-pf-search" type="search" placeholder="Search icon" aria-label="Search icon" value={query} onInput={(e) => setQuery(e.currentTarget.value)} />
          <div class="ef-pf-grid" data-kind="icon">
            {!shown ? (
              <Scan label="LOADING ICONS" />
            ) : shown.length ? (
              shown.map((i) => (
                <button key={i.id} type="button" class="ef-pf-icon" data-id={i.id} title={i.title} aria-pressed={i.id === icon} onClick={() => void pickIcon(i.id)}>
                  <img loading="lazy" src={profileIcon(i.id)} alt="" />
                </button>
              ))
            ) : (
              <p class="ef-dos-empty">NO ICONS</p>
            )}
          </div>
        </section>
        <section data-pane="file" hidden={tab !== 'file'}>
          <label class="ef-pf-field">
            <span>CALLSIGN</span>
            <input class="rlc-input" data-pref="callsign" maxLength={24} placeholder="Shown instead of the title" value={prefs.callsign} onInput={(e) => setProfilePrefs({ callsign: e.currentTarget.value.slice(0, 24) })} />
          </label>
          {SEGS.map(([key, label, options]) => (
            <div key={key} class="ef-pf-field">
              <span>{label}</span>
              <div class="ef-pf-seg" data-pref={key}>
                {options.map(([v, text]) => (
                  <button key={v} type="button" data-v={v} aria-pressed={String(prefs[key]) === v} onClick={() => setProfilePrefs({ [key]: parse(v) })}>
                    {text}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <p class="ef-pf-note">
            Field data syncs automatically with the account signed in to the client. With OP.GG data on, season stats and patch meta come from op.gg, which receives the Riot ID and region of the profile you open.
          </p>
        </section>
      </div>
    </aside>
  );
}
