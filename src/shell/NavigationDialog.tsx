import { useEffect, useRef, useState } from 'react';

export interface SearchResult { id: string; label: string; category: string; run: () => void }

export function NavigationDialog({ onClose, results }: { onClose: () => void; results: readonly SearchResult[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  const matches = results.filter(result => result.label.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8);
  function select(result: SearchResult) { onClose(); result.run(); }
  return <dialog id="pal" ref={dialog} aria-label="Search workspace navigation" onCancel={onClose}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <form className="card" onSubmit={event => { event.preventDefault(); if (matches[index]) select(matches[index]); }}>
      <input aria-label="Search pages" value={query} onChange={event => { setQuery(event.target.value); setIndex(0); }}
        onKeyDown={event => {
          if (!matches.length || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
          event.preventDefault();
          setIndex(previous => (previous + matches.length + (event.key === 'ArrowDown' ? 1 : -1)) % matches.length);
        }}
        placeholder="Search projects, tasks, notes or run a command…" autoComplete="off" />
      <div id="pr">{matches.length ? matches.map((match, rank) => <button key={match.id} type="button"
        className={rank === index ? 'selected-result' : undefined} onClick={() => select(match)}>
        <b>{match.label}</b><small>{match.category}</small>
      </button>) : <p className="mut">No matches</p>}</div>
    </form>
  </dialog>;
}
