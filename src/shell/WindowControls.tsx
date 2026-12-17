import { isTauri } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { Minus, Square, X } from 'lucide-react';
import { useState } from 'react';

const actions = [
  { label: 'Minimize', method: 'minimize', icon: Minus },
  { label: 'Maximize or restore', method: 'toggleMaximize', icon: Square },
  { label: 'Close', method: 'close', icon: X },
] as const;

export function WindowControls() {
  const native = isTauri();
  const [error, setError] = useState('');
  async function run(method: typeof actions[number]['method']) {
    if (!native) return;
    setError('');
    try {
      await getCurrentWindow()[method]();
    } catch {
      setError('The window action did not complete.');
    }
  }
  return <div className="wc" role="group" aria-label="Window controls">
    {actions.map(({ label, method, icon: Icon }) => <button type="button" key={method}
      className={method === 'close' ? 'wclose' : undefined} aria-label={label} title={label}
      disabled={!native} onClick={() => void run(method)}><Icon size={12} strokeWidth={1.2} aria-hidden="true" /></button>)}
    {error && <span id="toast" role="status">{error}</span>}
  </div>;
}
