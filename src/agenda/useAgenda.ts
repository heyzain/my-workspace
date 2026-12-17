import { workspaceKeys } from '../storage/keys';
import { useEffect, useState } from 'react';
import { useLocalRecord } from '../storage/useLocalRecord';
import { createAgenda, localDay, type AgendaState } from './model';

const key = workspaceKeys.agenda;
const errorMessage = 'Your agenda could not be saved. Existing data has not been overwritten.';
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isText = (value: unknown): value is string => typeof value === 'string';
const isSpace = (value: unknown) => value === 'work' || value === 'personal';
const isDay = (value: unknown) => isText(value) && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && !Number.isNaN(new Date(value + 'T12:00:00').getTime());

function isAgenda(value: unknown): value is AgendaState {
  return isObject(value) && Array.isArray(value.tasks) && Array.isArray(value.deadlines) && Array.isArray(value.completions)
    && value.tasks.every(item => isObject(item) && isText(item.id) && isSpace(item.space)
      && isText(item.title) && isText(item.projectId) && ['planned', 'progress', 'done'].includes(String(item.status))
      && (item.plannedFor === null || isDay(item.plannedFor)) && (item.completedOn === null || isDay(item.completedOn)))
    && value.deadlines.every(item => isObject(item) && isText(item.id) && isSpace(item.space) && isText(item.title) && isDay(item.day))
    && value.completions.every(item => isObject(item) && isText(item.id) && isSpace(item.space)
      && isText(item.title) && isDay(item.day) && typeof item.at === 'number' && Number.isFinite(item.at));
}

export function useAgenda() {
  const record = useLocalRecord({ key, seed: createAgenda,
    decode: value => isAgenda(value) ? value : undefined, errorMessage });
  const [today, setToday] = useState(localDay);
  useEffect(() => {
    const refresh = () => setToday(localDay());
    const id = window.setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh);
    return () => { window.clearInterval(id); window.removeEventListener('focus', refresh); };
  }, []);
  return { ...record, today };
}
