import type { Lcu } from '../../lcu';
import { prefs, setPrefs, type Prefs } from '../../shell/prefs';
import { Radio } from './Radio';
import { Replays } from './Replays';
import { Session } from './Session';
import { Squad } from './Squad';

type Tab = Prefs['opsTab'];

export const OPS_TABS: Array<[Tab, string, string]> = [
  ['session', 'SESSION', 'Today and the last 7 days'],
  ['squad', 'SQUAD', 'How you do with each friend'],
  ['replays', 'REPLAYS', 'Download and watch your games'],
  ['radio', 'RADIO', 'The Endfield soundtrack on the client'],
];

export function Ops({ lcu, onProfile }: { lcu: Lcu; onProfile?: (puuid: string | null) => void }) {
  const tab = prefs.value.opsTab;
  const [, title, sub] = OPS_TABS.find(([id]) => id === tab) ?? OPS_TABS[0]!;
  return (
    <section class="ef-ops" data-tab={tab}>
      <header class="ef-ops-head">
        <div>
          <p class="ef-deck-kicker">FIELD OPS  //  ENDFIELD INDUSTRIES</p>
          <h2>{title}</h2>
          <p class="ef-ops-sub">{sub}</p>
        </div>
        <nav class="ef-ops-tabs" role="tablist" aria-label="Field ops">
          {OPS_TABS.map(([id, label], i) => (
            <button type="button" key={id} role="tab" aria-selected={id === tab} onClick={() => setPrefs({ opsTab: id })}>
              <small>{String(i + 1).padStart(2, '0')}</small>
              {label}
            </button>
          ))}
        </nav>
      </header>
      <div class="ef-ops-body" role="tabpanel">
        {tab === 'session' ? <Session lcu={lcu} /> : null}
        {tab === 'squad' ? <Squad lcu={lcu} onProfile={onProfile} /> : null}
        {tab === 'replays' ? <Replays lcu={lcu} /> : null}
        {tab === 'radio' ? <Radio lcu={lcu} /> : null}
      </div>
    </section>
  );
}
