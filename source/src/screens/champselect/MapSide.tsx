import { useEffect, useState } from 'preact/hooks';
import { clientLocale } from '../../i18n';
import type { Champion } from '../../data/gamedata';
import { RoleIcon } from '../../ui/RoleIcon';
import { getJson } from '../profile/data';
import type { Lcu } from '../../lcu';
import { displayedChampion, type Cell, type Subteam } from './logic';
import { AbyssScene } from './AbyssScene';
import { ArenaScene } from './ArenaScene';
import { RiftScene } from './RiftScene';
import { ABYSS_MAP_ID } from './scene/abyss';
import { ARENA_MAP_ID } from './scene/arena';
import { RIFT_MAP_ID, sideName } from './scene/rift';
import { prefs } from '../../shell/prefs';

interface MapEntry {
  id: number;
  gameMode: string;
  assets?: Record<string, string>;
  properties?: { suppressRunesMasteriesPerks?: boolean };
}

const loadMaps = () => getJson<MapEntry[]>('/lol-maps/v2/maps').then((l) => l ?? []);

const NO_WARD_MAPS = [12, 30];

export function useMapRules(mapId: number | undefined, gameMode: string | null): { runes: boolean; ward: boolean } {
  const [suppress, setSuppress] = useState<boolean | null>(null);
  useEffect(() => {
    setSuppress(null);
    if (!mapId) return;
    let live = true;
    void loadMaps().then((list) => {
      const m = list.find((x) => x.id === mapId && x.gameMode === gameMode) ?? list.find((x) => x.id === mapId);
      if (live) setSuppress(m?.properties?.suppressRunesMasteriesPerks === true);
    });
    return () => void (live = false);
  }, [mapId, gameMode]);
  return { runes: !(suppress ?? gameMode === 'CHERRY'), ward: !NO_WARD_MAPS.includes(mapId ?? 0) };
}

export function useMapArt(mapId: number | undefined, gameMode: string | undefined): { south: string; north: string } | null {
  const [art, setArt] = useState<{ south: string; north: string } | null>(null);
  useEffect(() => {
    setArt(null);
    if (!mapId) return;
    let live = true;
    void loadMaps().then((list) => {
      const entries = list.filter((m) => m.id === mapId && m.assets?.['map-south']);
      const m = entries.find((x) => x.gameMode === gameMode) ?? entries[0];
      if (live && m?.assets) setArt({ south: `/${m.assets['map-south']}`, north: `/${m.assets['map-north'] ?? m.assets['map-south']}` });
    });
    return () => void (live = false);
  }, [mapId, gameMode]);
  return art;
}

interface MapSideProps {
  art: { south: string; north: string } | null;
  mapId?: number;
  cells: Cell[];
  subteams?: Subteam[];
  localCellId: number;
  champions: Map<number, Champion>;
  name: Lcu['name'];
  diving?: boolean;
  dim?: boolean;
}

let noWebgl = false;
export const retryWebgl = (): void => void (noWebgl = false);
export const sceneOnly = (mapId: number | undefined): boolean => mapId === ARENA_MAP_ID && prefs.value.riftMap && !noWebgl;

export function MapSide({ art, mapId, cells, subteams, localCellId, champions, name, diving = false, dim = false }: MapSideProps) {
  const [failed, setFailed] = useState(noWebgl);
  const arena = mapId === ARENA_MAP_ID;
  const blue = arena || (cells[0]?.team ?? 1) === 1;
  const fail = () => {
    noWebgl = true;
    setFailed(true);
  };
  if (arena && subteams?.length && prefs.value.riftMap && !failed) return <ArenaScene subteams={subteams} localCellId={localCellId} champions={champions} name={name} diving={diving} onFail={fail} />;
  if (!art) return null;
  if ((mapId === RIFT_MAP_ID || mapId === ABYSS_MAP_ID) && prefs.value.riftMap && !failed) {
    const props = { side: blue ? 'blue' : 'red', cells, localCellId, champions, name, diving, onFail: fail } as const;
    return mapId === RIFT_MAP_ID ? <RiftScene {...props} /> : <AbyssScene {...props} dim={dim} />;
  }
  return (
    <div class="rlc-cs-map" data-side={blue ? 'blue' : 'red'} data-diving={diving ? 'true' : undefined} data-dim={dim && !diving ? 'true' : undefined}>
      <img class="rlc-cs-map-art" src={blue ? art.south : art.north} alt="" />
      {arena ? null : <p class="rlc-cs-map-side">{sideName(blue ? 'blue' : 'red', clientLocale())}</p>}
      <div class="rlc-cs-map-picks">
        {cells.map((c) => {
          const shown = displayedChampion(c);
          const champ = shown ? champions.get(shown.championId) : undefined;
          return (
            <span key={c.cellId} class="rlc-cs-map-pick" data-locked={shown?.locked ? 'true' : undefined} title={champ?.name}>
              {champ?.icon ? <img src={champ.icon} alt={champ.name} /> : <i aria-hidden="true" />}
              {c.assignedPosition ? <RoleIcon role={c.assignedPosition} /> : null}
            </span>
          );
        })}
      </div>
    </div>
  );
}
