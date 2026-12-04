import { createContext, type ComponentChildren } from 'preact';
import { useContext } from 'preact/hooks';
import { t } from '../../i18n';

export const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export interface SearchScope {
  q: string;
  scope: string;
}

export const SearchContext = createContext<SearchScope>({ q: '', scope: '' });

export const matches = (q: string, ...texts: Array<string | undefined>) => !q || fold(texts.filter(Boolean).join(' ')).includes(q);

function Marked({ text, q }: { text: string; q: string }) {
  const at = q ? fold(text).indexOf(q) : -1;
  if (at < 0 || fold(text).length !== text.length) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

export function Card({ title, children, ...rest }: { title?: string; children: ComponentChildren; class?: string; 'data-card'?: string; 'data-name'?: string }) {
  const parent = useContext(SearchContext);
  const cls = rest.class ? `rlc-st-card ${rest.class}` : 'rlc-st-card';
  return (
    <SearchContext.Provider value={{ q: parent.q, scope: `${parent.scope} ${title ?? ''}` }}>
      <section class={cls} data-card={rest['data-card']} data-name={rest['data-name']}>
        {title ? <h3>{title}</h3> : null}
        {children}
      </section>
    </SearchContext.Provider>
  );
}

export function Row({ name, desc, children }: { name: string; desc?: string; children: ComponentChildren }) {
  const { q, scope } = useContext(SearchContext);
  if (!matches(q, name, desc, scope)) return null;
  return (
    <div class="rlc-st-line" data-name={name}>
      <div class="rlc-st-line-text">
        <b>
          <Marked text={name} q={q} />
        </b>
        {desc ? (
          <span>
            <Marked text={desc} q={q} />
          </span>
        ) : null}
      </div>
      <div class="rlc-st-line-ctl">{children}</div>
    </div>
  );
}

export function Switch({ label, checked, onChange, dataKey }: { label: string; checked: boolean; onChange: (on: boolean, el: HTMLInputElement) => void; dataKey?: string }) {
  return <input type="checkbox" role="switch" class="rlc-st-switch" aria-label={label} data-key={dataKey} checked={checked} onChange={(e) => onChange(e.currentTarget.checked, e.currentTarget)} />;
}

export function Seg<T extends string | number>({ label, value, options, onPick, dataKey }: { label: string; value: T; options: Array<[T, string]>; onPick: (v: T) => void; dataKey?: string }) {
  return (
    <div class="rlc-st-seg" role="group" aria-label={label} data-key={dataKey}>
      {options.map(([v, text]) => (
        <button type="button" key={String(v)} aria-pressed={v === value} onClick={() => v !== value && onPick(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

export function Range(props: { label: string; value: number; min: number; max: number; step: number; text: string; dataKey?: string; onInput?: (v: number) => void; onChange?: (v: number, el: HTMLInputElement) => void }) {
  return (
    <span class="rlc-st-range">
      <input
        type="range"
        aria-label={props.label}
        data-key={props.dataKey}
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onInput={props.onInput ? (e) => props.onInput!(Number(e.currentTarget.value)) : undefined}
        onChange={props.onChange ? (e) => props.onChange!(Number(e.currentTarget.value), e.currentTarget) : undefined}
      />
      <output>{props.text}</output>
    </span>
  );
}

export const pct = (v: number) => `${Math.round(v * 100)}%`;

export function VolumeRow(props: { name: string; desc?: string; muted: boolean; value: number; max?: number; step?: number; dataKey?: string; onMute: (muted: boolean) => void; onInput?: (v: number) => void; onChange: (v: number, el: HTMLInputElement) => void }) {
  const max = props.max ?? 1;
  const label = `${t(props.muted ? 'stUnmute' : 'stMute')}: ${props.name}`;
  return (
    <Row name={props.name} desc={props.desc}>
      <button type="button" class="rlc-st-mute" aria-pressed={props.muted} aria-label={label} title={label} data-key={props.dataKey ? `${props.dataKey}:mute` : undefined} onClick={() => props.onMute(!props.muted)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9h4l5-4v14l-5-4H4z" />
          {props.muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />}
        </svg>
      </button>
      <span class="rlc-st-range" data-muted={props.muted ? 'true' : undefined}>
        <input
          type="range"
          aria-label={props.name}
          data-key={props.dataKey}
          min={0}
          max={max}
          step={props.step ?? (max === 1 ? 0.01 : 1)}
          value={props.value}
          onInput={props.onInput ? (e) => props.onInput!(Number(e.currentTarget.value)) : undefined}
          onChange={(e) => {
            props.onChange(Number(e.currentTarget.value), e.currentTarget);
            if (props.muted) props.onMute(false);
          }}
        />
        <output>{props.muted ? t('stMuted') : pct(props.value / max)}</output>
      </span>
    </Row>
  );
}
