import type { Space } from '../shell/navigation';

export const types = [['idea', 'Idea'], ['task', 'Task'], ['note', 'Note']] as const;
export type CaptureKind = typeof types[number][0];
export interface Capture { id: string; space: Space; text: string; kind: CaptureKind }
export interface Note { id: string; space: Space; title: string; body: string; projectId: string }
export interface CaptureState { inbox: readonly Capture[]; notes: readonly Note[] }

export const seedCapture = (): CaptureState => ({
  inbox: [
    { id: 'i1', space: 'work', text: 'Look into WebSocket seat updates', kind: 'idea' },
    { id: 'i2', space: 'work', text: 'Renew the Poster Studio domain', kind: 'task' },
    { id: 'i3', space: 'personal', text: 'Buy a birthday gift', kind: 'task' },
  ],
  notes: [
    { id: 'n1', space: 'work', title: 'EventSeat API notes',
      body: 'POST /reservations holds a seat for 10 minutes.\nSeat selection must call /holds before checkout.', projectId: 'work-0' },
    { id: 'n2', space: 'work', title: 'UI spec review checklist',
      body: '- Dock behaviour\n- Resume Work flow\n- Quick Access', projectId: 'work-1' },
  ],
});

function entry(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function base(value: unknown): value is Record<string, unknown> {
  return entry(value) && typeof value.id === 'string' && (value.space === 'work' || value.space === 'personal');
}
export function decodeCapture(value: unknown): CaptureState | undefined {
  if (!entry(value) || !Array.isArray(value.inbox) || !Array.isArray(value.notes)
    || !value.inbox.every(item => base(item) && typeof item.text === 'string' && types.some(([kind]) => kind === item.kind))
    || !value.notes.every(item => base(item) && typeof item.title === 'string' && typeof item.body === 'string'
      && typeof item.projectId === 'string')) return;
  return { inbox: value.inbox, notes: value.notes };
}
