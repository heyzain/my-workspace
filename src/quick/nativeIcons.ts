import { invoke, isTauri } from '@tauri-apps/api/core';
import { useCallback, useSyncExternalStore } from 'react';

const batchSize = 24;
const images = new Map<string, string | null>();
const pending = new Set<string>();
const queued = new Set<string>();
const subscribers = new Map<string, Set<() => void>>();
let timer: number | undefined;

function setImage(id: string, value: string | null) {
  images.set(id, value);
  subscribers.get(id)?.forEach(notify => notify());
}

function queueFlush() {
  if (timer === undefined) timer = window.setTimeout(() => void flush(), 12);
}

async function flush() {
  timer = undefined;
  const ids = Array.from(queued).slice(0, batchSize);
  for (const id of ids) queued.delete(id);
  if (queued.size) queueFlush();
  if (!ids.length) return;
  try {
    const result = await invoke<Readonly<Record<string, string>>>('get_installed_app_icons', { appIds: ids });
    for (const id of ids) {
      const raw = Object.prototype.hasOwnProperty.call(result, id) ? result[id] : undefined;
      const source = typeof raw === 'string' && raw.startsWith('iVBORw0KGgo') && raw.length <= 120_000
        && /^[A-Za-z0-9+/]+={0,2}$/.test(raw) ? 'data:image/png;base64,' + raw : null;
      setImage(id, source);
    }
  } catch {
    for (const id of ids) setImage(id, null);
  } finally {
    for (const id of ids) pending.delete(id);
  }
}

export function requestIcon(id: string) {
  if (!isTauri() || images.has(id) || pending.has(id)) return;
  pending.add(id);
  queued.add(id);
  queueFlush();
}

export function useNativeIcon(id?: string) {
  const subscribe = useCallback((notify: () => void) => {
    if (!id) return () => undefined;
    const set = subscribers.get(id) ?? new Set<() => void>();
    set.add(notify);
    subscribers.set(id, set);
    return () => {
      set.delete(notify);
      if (!set.size) subscribers.delete(id);
    };
  }, [id]);
  const snapshot = useCallback(() => id ? images.get(id) ?? undefined : undefined, [id]);
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
