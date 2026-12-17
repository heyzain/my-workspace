import { Plus } from 'lucide-react';
import { pages, type Page } from './navigation';
import type { Shortcut } from '../quick/model';
import { dockColor, shortcutIcon } from '../quick/visuals';

interface DockProps {
  page: Page; onNavigate: (page: Page) => void; inboxCount: number; shortcuts: readonly Shortcut[];
  onPreview: (items: readonly Shortcut[]) => void; onAdd: () => void;
}

export function Dock({ page, onNavigate, inboxCount, shortcuts, onPreview, onAdd }: DockProps) {
  const navButton = (id: Page) => {
    const { label, icon: Icon } = pages[id];
    return <button key={id} type="button" className={page === id ? 'nv on' : 'nv'} data-tip={label}
      aria-label={label} aria-current={page === id ? 'page' : undefined} onClick={() => onNavigate(id)}>
      <Icon className="ic" aria-hidden="true" />{id === 'inbox' && inboxCount > 0 && <b aria-hidden="true">{inboxCount}</b>}
    </button>;
  };
  return <nav id="dock" className="dock" aria-label="Primary">
    <div className="zone">{(['home', 'day', 'inbox', 'projects', 'notes'] as const).map(navButton)}</div>
    <div className="zone z2" role="group" aria-label="App launcher">
      {navButton('quick')}
      {shortcuts.filter(item => item.pinned).slice(0, 7).map(item => {
        const Icon = shortcutIcon(item);
        return <button type="button" className="tile" key={item.id} style={{ color: dockColor(shortcuts.indexOf(item)) }}
          data-tip={item.name} aria-label={'Launch ' + item.name} onClick={() => onPreview([item])}><Icon className="ic" aria-hidden="true" /></button>;
      })}
      <button type="button" className="tile add-shortcut" aria-label="Add shortcut" onClick={onAdd}><Plus className="ic" /></button>
    </div>
    <div className="zone">{navButton('settings')}</div>
  </nav>;
}
