import { useEffect, useId, useRef, useState } from 'react';
import { AppWindow, Check, RefreshCw, Search } from 'lucide-react';
import { InstalledAppIcon } from './InstalledAppIcon';
import { listInstalledApps, type InstalledApp } from './installedApps';

interface Props {
  existing: ReadonlySet<string>; canPin: boolean;
  onAdd: (app: InstalledApp, pin: boolean) => boolean; onClose: () => void;
}

export function InstalledAppPicker({ existing, canPin, onAdd, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [items, setItems] = useState<readonly InstalledApp[]>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string>();
  const [pin, setPin] = useState(canPin);
  const [request, setRequest] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const element = ref.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  useEffect(() => {
    let active = true;
    listInstalledApps().then(apps => {
      if (!active) return;
      setItems(apps);
      setLoading(false);
    }, reason => {
      if (!active) return;
      setError(typeof reason === 'string' ? reason : 'Could not load installed apps.');
      setLoading(false);
    });
    return () => { active = false; };
  }, [request]);

  const results = items.filter(item => item.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const app = results.find(item => item.id === selected && !existing.has(item.id));
  function refresh() {
    setLoading(true);
    setError('');
    setSelected(undefined);
    setRequest(previous => previous + 1);
  }

  return <dialog className="form-dialog installed-picker" ref={ref} aria-labelledby={title} onCancel={onClose}>
    <div className="card">
      <h3 className="ser" id={title}>Add installed app</h3>
      <p className="mut">Choose an app from your Windows app list.</p>
      <div className="installed-picker-search">
        <Search className="ic" aria-hidden="true" />
        <input aria-label="Search installed apps" placeholder="Search apps." value={query}
          onChange={event => setQuery(event.target.value)} />
        <button className="xb" type="button" aria-label="Refresh installed apps" disabled={loading} onClick={refresh}>
          <RefreshCw className="ic" />
        </button>
      </div>
      <div className="installed-picker-list" role="group" aria-label="Installed app results" aria-busy={loading}>
        {loading ? <p className="mut">Loading Windows apps.</p> : error ? <p role="alert">{error}</p> :
          results.length ? results.map(item => <button type="button" key={item.id}
            className={selected === item.id ? 'installed-option on' : 'installed-option'} disabled={existing.has(item.id)}
            aria-pressed={selected === item.id} aria-label={item.name} onClick={() => setSelected(item.id)}>
            <InstalledAppIcon id={item.id} fallback={<AppWindow className="ic" />} /><span>{item.name}</span>
            {existing.has(item.id) ? <small className="mut">Added</small> : selected === item.id && <Check className="ic" />}
          </button>) : <p className="mut">No matching installed apps.</p>}
      </div>
      <label className="installed-pin"><input type="checkbox" checked={pin} disabled={!canPin}
        onChange={event => setPin(event.target.checked)} />Pin to dock</label>
      {!canPin && <p className="mut">Your dock is full. Unpin a shortcut to make room.</p>}
      <div className="btns"><button type="button" className="ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="pri" disabled={!app} onClick={() => {
          if (app && onAdd(app, pin && canPin)) onClose();
        }}>Add app</button></div>
    </div>
  </dialog>;
}
