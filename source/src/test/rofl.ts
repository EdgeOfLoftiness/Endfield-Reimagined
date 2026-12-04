import type { RoflStats } from '../endfield/rofl';

export function player(over: RoflStats = {}): RoflStats {
  return { PUUID: 'me', TEAM: '100', TEAM_POSITION: 'BOTTOM', WIN: 'Win', TIME_PLAYED: '1800', SKIN: 'Jhin', ...over };
}

export function roflBytes(players: RoflStats[], filler = 5000, version = '16.23.841.8428'): Uint8Array {
  const enc = new TextEncoder();
  const head = new Uint8Array(15 + version.length + 9);
  head.set([82, 73, 79, 84, 2, 0]);
  head[14] = version.length;
  head.set(enc.encode(version), 15);
  const meta = enc.encode(JSON.stringify({ gameLength: 1800000, lastGameChunkId: 60, lastKeyFrameId: 30, statsJson: JSON.stringify(players) }));
  const len = new Uint8Array(4);
  new DataView(len.buffer).setUint32(0, meta.length, true);
  const out = new Uint8Array(head.length + filler + meta.length + 4);
  out.set(head, 0);
  out.set(meta, head.length + filler);
  out.set(len, head.length + filler + meta.length);
  return out;
}

export function streamed(bytes: Uint8Array, chunk = 65536): Response {
  return new Response(
    new ReadableStream<Uint8Array>({
      start(c) {
        for (let at = 0; at < bytes.length; at += chunk) c.enqueue(bytes.slice(at, at + chunk));
        c.close();
      },
    }),
  );
}

export const PERKS = [
  { id: 8008, name: 'Lethal Tempo', iconPath: '/lt.png', endOfGameStatDescs: ['Max Attack Speed Uptime: @eogvar1@:@eogvar2@<br>Damage Dealt: @eogvar2@'] },
  { id: 8214, name: 'Summon Aery', iconPath: '/aery.png', endOfGameStatDescs: ['Damage Dealt: @eogvar1@', 'Damage Shielded: @eogvar2@'] },
  { id: 8463, name: 'Font of Life', iconPath: '/font.png', endOfGameStatDescs: ['Total Ally Healing: @eogvar1@'] },
  { id: 8446, name: 'Demolish', iconPath: '/demo.png', endOfGameStatDescs: ['Total Bonus Damage: @eogvar1@'] },
  { id: 8232, name: 'Waterwalking', iconPath: '/ww.png', endOfGameStatDescs: ['Total time active: @eogvar1@:@eogvar2@'] },
  { id: 9111, name: 'Triumph', iconPath: '/tri.png', endOfGameStatDescs: ['Total Health Restored: @eogvar1@', 'Total bonus gold granted: @eogvar2@'] },
  { id: 8473, name: 'Bone Plating', iconPath: '/bp.png', endOfGameStatDescs: ['Total Damage Blocked: @eogvar1@'] },
  { id: 8429, name: 'Conditioning', iconPath: '/cond.png', endOfGameStatDescs: ['Percent of game active: @eogvar1@%', 'Total Bonus Armor: @eogvar2@'] },
  { id: 8224, name: 'Axiom Arcanist', iconPath: '/ax.png', endOfGameStatDescs: ['Ultimate Cooldown Reduced: @eogvar1@ Seconds', 'Bonus Ultimate Damage/Healing/Shielding To Champions: @eogvar2@'] },
  { id: 8226, name: 'Manaflow Band', iconPath: '/mf.png', endOfGameStatDescs: ['Total bonus mana: @eogvar1@', 'Total mana restored: @eogvar2@'] },
];
