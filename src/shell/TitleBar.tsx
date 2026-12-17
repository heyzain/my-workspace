import { Plus, Search } from 'lucide-react';
import { WindowControls } from './WindowControls';
import type { Space } from './navigation';

const spaces = [{ key: 'personal', name: 'Personal', color: '#D98E04' },
  { key: 'work', name: 'Work', color: '#4A7BFF' }] as const;

interface TitleBarProps {
  space: Space;
  onSpaceChange: (space: Space) => void;
  onSearch: () => void;
  onCapture: () => void;
}

export function TitleBar({ space, onSpaceChange, onSearch, onCapture }: TitleBarProps) {
  return <header className="tb" data-tauri-drag-region>
    <svg className="brand-mark" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="3" width="13" height="13" rx="4" fill="#8A8272" />
      <rect x="9" y="8" width="13" height="13" rx="4" fill="#FF6A3D" />
    </svg>
    <b className="brand-name" data-tauri-drag-region>My Workspace</b>
    <div className="seg" role="group" aria-label="Workspace">
      {spaces.map(({ key, name, color }) => <button key={key} type="button"
        className={space === key ? 'on' : ''} aria-pressed={space === key} onClick={() => onSpaceChange(key)}>
        <i className="dot" aria-hidden="true" style={{ backgroundColor: color }} />{name}
      </button>)}
    </div>
    <button className="srch" type="button" onClick={onSearch} aria-label="Search or run a command">
      <Search className="ic" size={16} />Search or run a command<span className="kbd">Ctrl K</span>
    </button>
    <button className="cap" type="button" aria-label="Quick Capture" onClick={onCapture}>
      <span className="capi"><Plus size={14} strokeWidth={2.2} /></span>Quick Capture<span className="kbd2">Alt N</span>
    </button>
    <WindowControls />
  </header>;
}
