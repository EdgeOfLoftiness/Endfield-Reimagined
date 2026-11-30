import type { ComponentChildren } from 'preact';
import { t, type TextKey } from '../../i18n';
import { bannerImage, borderUrl, iconUrl, type BannerCatalog, type Look } from './look';

function Part({ tab, cls, label, onEdit, style, children }: {
  tab: Tab;
  cls: string;
  label: TextKey;
  onEdit?: (tab: Tab) => void;
  style?: Record<string, string>;
  children?: ComponentChildren;
}) {
  return onEdit ? (
    <button type="button" class={cls} style={style} aria-label={t(label)} title={t(label)} onClick={() => onEdit(tab)}>
      {children}
    </button>
  ) : (
    <div class={cls} style={style}>
      {children}
    </div>
  );
}

export function Badge({ look, banners, onEdit, bare }: { look: Look; banners: BannerCatalog | null; onEdit?: (tab: Tab) => void; bare?: boolean }) {
  const banner = bannerImage(banners, look.banner, look.tier);
  return (
    <div class="rlc-pf-id" data-editable={onEdit ? 'true' : undefined} data-bare={bare ? 'true' : undefined}>
      {bare ? null : <Part tab="banners" cls="rlc-pf-banner" label="profEditBanner" onEdit={onEdit} style={banner ? { backgroundImage: `url("${banner}")` } : undefined} />}
      <div class="rlc-pf-crest" data-crest={look.crest} data-tier={(look.tier || 'none').toLowerCase()}>
        <Part tab="borders" cls="rlc-pf-ring" label="profEditBorder" onEdit={onEdit}>
          {look.crest === 'prestige' ? <img class="rlc-pf-border" src={borderUrl(look.prestige)} alt="" /> : <span class="rlc-pf-rim" />}
        </Part>
        <Part tab="icons" cls="rlc-pf-face" label="profEditIcon" onEdit={onEdit}>
          {look.icon ? <img class="rlc-pf-icon" src={iconUrl(look.icon)} alt="" /> : <span class="rlc-pf-icon" />}
        </Part>
        {look.level ? <b class="rlc-pf-level">{look.level}</b> : null}
      </div>
    </div>
  );
}

export type Tab = 'icons' | 'borders' | 'titles' | 'banners' | 'background';
