import { BookOpen, CodeXml, Figma, FolderOpen, Github, Image, Plus } from 'lucide-react';
import { pages, type Page } from './navigation';

const shortcuts = [
  { name: 'VS Code', icon: CodeXml, color: '#7AA7FF' },
  { name: 'GitHub', icon: Github, color: '#FF8FC0' },
  { name: 'Figma', icon: Figma, color: '#B79CFF' },
  { name: 'Notion', icon: BookOpen, color: '#F2C14E' },
  { name: 'File Explorer', icon: FolderOpen, color: '#8FB4E8' },
  { name: 'Poster Studio', icon: Image, color: '#E0A878' },
] as const;

interface DockProps { page: Page; onNavigate: (page: Page) => void; inboxCount: number }

export function Dock({ page, onNavigate, inboxCount }: DockProps) {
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
      {shortcuts.map(({ name, icon: Icon, color }) => <button type="button" className="tile" key={name}
        style={{ color }} data-tip={name} aria-label={name} disabled><Icon className="ic" aria-hidden="true" /></button>)}
      <button type="button" className="tile add-shortcut" aria-label="Add shortcut" disabled><Plus className="ic" /></button>
    </div>
    <div className="zone">{navButton('settings')}</div>
  </nav>;
}
