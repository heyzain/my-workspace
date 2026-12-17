import { useRef, useState } from 'react';

interface RecordOptions<T> {
  key: string; seed: () => T; decode: (value: unknown) => T | undefined; errorMessage: string;
}

export function useLocalRecord<T>({ key, seed, decode, errorMessage }: RecordOptions<T>) {
  const [initial] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return { state: seed(), blocked: false };
      const state = decode(JSON.parse(raw) as unknown);
      if (state !== undefined) return { state, blocked: false };
    } catch { /* keep an unreadable record intact */ }
    return { state: seed(), blocked: true };
  });
  const [state, setState] = useState(initial.state);
  const [error, setError] = useState(initial.blocked ? errorMessage : '');
  const current = useRef(initial.state);
  function update(change: (previous: T) => T) {
    if (initial.blocked) return false;
    const next = change(current.current);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setError(errorMessage);
      return false;
    }
    current.current = next;
    setState(next);
    setError('');
    return true;
  }
  return { state, error, update };
}
