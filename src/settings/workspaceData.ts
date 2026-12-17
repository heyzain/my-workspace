import { workspaceKeys } from '../storage/keys';
import { createInitialState } from '../projects/model';
import { createAgenda } from '../agenda/model';
import { seedCapture } from '../capture/model';
import { seedQuick } from '../quick/model';

export type DataAction = 'clear' | 'reset';
type Snapshot = Record<string, string | null>;
interface Undo { before: Snapshot; after: Snapshot; expires: number }
const keys = Object.values(workspaceKeys);
const undoKey = 'my-workspace.undo.v1';

function readCurrent(): Snapshot {
  return Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)]));
}

function apply(values: Snapshot) {
  for (const key of keys) {
    const value = values[key];
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  }
}

function isSnapshot(value: unknown): value is Snapshot {
  return typeof value === 'object' && value !== null
    && keys.every(key => key in value && ((value as Snapshot)[key] === null || typeof (value as Snapshot)[key] === 'string'));
}

function readUndo(): Undo | undefined {
  const raw = sessionStorage.getItem(undoKey);
  if (raw === null) return;
  const value: Partial<Undo> = JSON.parse(raw);
  if (typeof value.expires === 'number' && value.expires > Date.now() && isSnapshot(value.before) && isSnapshot(value.after)) {
    return { before: value.before, after: value.after, expires: value.expires };
  }
  sessionStorage.removeItem(undoKey);
}

export function undoExpiry(): number {
  try { return readUndo()?.expires ?? 0; } catch { return 0; }
}

export function replaceWorkspace(action: DataAction): boolean {
  let before: Snapshot | undefined;
  try {
    before = readCurrent();
    const reset = action === 'reset';
    const after: Snapshot = {
      [workspaceKeys.projects]: JSON.stringify(reset ? createInitialState() : { projects: [], selected: {}, session: null, history: [] }),
      [workspaceKeys.agenda]: JSON.stringify(reset ? createAgenda() : { tasks: [], deadlines: [], completions: [] }),
      [workspaceKeys.capture]: JSON.stringify(reset ? seedCapture() : { inbox: [], notes: [] }),
      [workspaceKeys.worklog]: JSON.stringify({ entries: [], reviews: [] }),
      [workspaceKeys.quick]: JSON.stringify(reset ? seedQuick() : { shortcuts: [], stacks: [] }),
    };
    sessionStorage.setItem(undoKey, JSON.stringify({ before, after, expires: Date.now() + 12000 }));
    apply(after);
    return true;
  } catch {
    if (before) { try { apply(before); } catch { /* report failure rather than claim rollback */ } }
    try { sessionStorage.removeItem(undoKey); } catch { /* storage unavailable */ }
    return false;
  }
}

export function undoWorkspace(): boolean {
  try {
    const undo = readUndo();
    if (!undo) return false;
    const current = readCurrent();
    if (!keys.every(key => current[key] === undo.after[key])) return false;
    try {
      apply(undo.before);
      sessionStorage.removeItem(undoKey);
      return true;
    } catch {
      try { apply(current); } catch { /* report failure rather than claim rollback */ }
      return false;
    }
  } catch {
    return false;
  }
}
