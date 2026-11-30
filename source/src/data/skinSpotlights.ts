import table from './skinSpotlights.json';

const ID = /^[\w-]{11}$/;

export function spotlightOf(skinId: number | undefined): string | null {
  const id = skinId ? (table as Record<string, string>)[String(skinId)] : undefined;
  return id && ID.test(id) ? id : null;
}
