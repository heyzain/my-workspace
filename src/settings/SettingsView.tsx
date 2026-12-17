import { PageHeading } from '../ui/PageHeading';
import { accents, themes, type AppearanceFlow } from './appearance';
import type { DataAction } from './workspaceData';

interface Props { appearance: AppearanceFlow; counts: readonly [string, number][]; onData: (action: DataAction) => void }
export function SettingsView({ appearance, counts, onData }: Props) {
  return <div className="pg col">
    <PageHeading title="Settings" subtitle="Appearance and data." />
    <section className="panel settings-panel"><h3 className="ser h3">Accent</h3>
      <div className="accent-options" role="group" aria-label="Accent color">
        {accents.map(accent => <button type="button" key={accent} className={'sw' + (appearance.state.accent === accent ? ' on' : '')}
          style={{ backgroundColor: accent }} aria-label={'Accent ' + accent} aria-pressed={appearance.state.accent === accent}
          onClick={() => appearance.update(previous => ({ ...previous, accent }))} />)}
      </div>
    </section>
    <section className="panel settings-panel"><h3 className="ser h3">Theme</h3>
      <div className="seg theme-options" role="group" aria-label="Theme">
        {themes.map(theme => <button type="button" key={theme} className={appearance.state.theme === theme ? 'on' : ''}
          aria-pressed={appearance.state.theme === theme} onClick={() => appearance.update(previous => ({ ...previous, theme }))}>{theme}</button>)}
      </div>
    </section>
    <section className="panel settings-panel"><h3 className="ser h3">Data</h3>
      <p className="mut">Your workspace is saved on this device and survives a restart.</p>
      <p className="mut data-count">{counts.map(([label, count]) => count + ' ' + label).join(' \u00b7 ')}</p>
      <div className="data-buttons">
        <button type="button" className="ghost" onClick={() => onData('reset')}>Reset demo data</button>
        <button type="button" className="ghost danger" onClick={() => onData('clear')}>Clear all data</button>
      </div>
      <p className="mut data-count">Clear all data starts from an empty workspace. Reset restores the demo content.</p>
    </section>
  </div>;
}
