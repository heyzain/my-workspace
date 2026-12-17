import { useEffect, useRef, useState } from 'react';
import { pageOrder, pages, type Page } from './navigation';

interface NavigationDialogProps { onClose: () => void; onNavigate: (page: Page) => void }

export function NavigationDialog({ onClose, onNavigate }: NavigationDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  const matches = pageOrder.filter(id => pages[id].label.toLowerCase().includes(query.trim().toLowerCase()));
  function select(id: Page) { onNavigate(id); onClose(); }
  return <dialog id="pal" ref={dialog} aria-label="Search workspace navigation" onCancel={onClose}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <form className="card" onSubmit={event => { event.preventDefault(); if (matches[0]) select(matches[0]); }}>
      <input aria-label="Search pages" value={query} onChange={event => setQuery(event.target.value)}
        placeholder="Search projects, tasks, notes or run a command…" autoComplete="off" />
      <div id="pr">{matches.length ? matches.map(id => <button key={id} type="button" onClick={() => select(id)}>
        <b>Go to {pages[id].label}</b><small>Navigate</small>
      </button>) : <p className="mut">No matches</p>}</div>
    </form>
  </dialog>;
}
