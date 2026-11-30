import { t } from '../i18n';
import type { ThemeEngine } from '../theme/engine';
import { toggleEnabled } from './layer';

const GROUP = 'Endfield Reimagined';

export function registerCommands(_themes?: ThemeEngine): void {
  const bar = window.CommandBar;
  if (!bar) return;
  bar.addAction({ name: `${GROUP}: ${t('toggleLayer')}`, group: GROUP, perform: toggleEnabled });
}
