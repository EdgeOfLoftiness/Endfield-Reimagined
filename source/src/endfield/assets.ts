let base = '';

export function setAssetBase(url: string): void {
  base = url;
}

export const asset = (path: string): string => `${base}endfield/${path}`;

export const wallsBase = (): string => `${base}themes/endfield-nocturno/walls/`;
