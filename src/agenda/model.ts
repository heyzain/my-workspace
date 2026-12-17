import type { Space } from '../shell/navigation';
import { demo } from '../home/demo';

export type TaskStatus = 'planned' | 'progress' | 'done';
export type Placement = 'today' | 'tomorrow' | 'backlog';
export interface Task {
  id: string; space: Space; title: string; projectId: string; status: TaskStatus;
  plannedFor: string | null; completedOn: string | null;
}
export interface Deadline { id: string; space: Space; title: string; day: string }
export interface Completion { id: string; space: Space; title: string; day: string; at: number }
export interface AgendaState { tasks: readonly Task[]; deadlines: readonly Deadline[]; completions: readonly Completion[] }

export function localDay(date = new Date()) {
  return [String(date.getFullYear()).padStart(4, '0'), String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')].join('-');
}

export function offsetDay(day: string, amount: number) {
  const date = new Date(day + 'T12:00:00');
  date.setDate(date.getDate() + amount);
  return localDay(date);
}

export function dateFor(placement: Placement, today: string) {
  return placement === 'backlog' ? null : placement === 'tomorrow' ? offsetDay(today, 1) : today;
}

export function placementOf(task: Task, today: string): Placement {
  return task.plannedFor === null ? 'backlog' : task.plannedFor > today ? 'tomorrow' : 'today';
}

export function visibleToday(task: Task, today: string) {
  return task.plannedFor !== null && task.plannedFor <= today && (task.status !== 'done' || task.completedOn === today);
}

export function changeTaskStatus(agenda: AgendaState, task: Task, status: TaskStatus, today: string): AgendaState {
  const replacement = { ...task, status, completedOn: status === 'done' ? today : null };
  const completions = status === 'done' && task.status !== 'done'
    ? [...agenda.completions, { id: crypto.randomUUID(), space: task.space, title: task.title, day: today, at: Date.now() }]
    : agenda.completions;
  return { ...agenda, tasks: agenda.tasks.map(item => item.id === task.id ? replacement : item), completions };
}

export function createAgenda(today = localDay()): AgendaState {
  const dates = { NOV: '11', DEC: '12' };
  const spaces = ['work', 'personal'] as const;
  const tasks = spaces.flatMap(space => demo[space].tasks.map((item, index): Task => {
    const projectIndex = demo[space].projects.findIndex(project => project.name === item.project.split(' · ')[0]);
    return { id: 'demo-' + space + '-' + index, space, title: item.title,
      projectId: projectIndex >= 0 ? space + '-' + projectIndex : '', status: item.status,
      plannedFor: item.carry ? offsetDay(today, -1) : today, completedOn: null };
  }));
  tasks.push({ id: 'demo-tomorrow', space: 'work', projectId: 'work-0', title: 'Write seat-hold expiry tests',
    status: 'planned', plannedFor: offsetDay(today, 1), completedOn: null });
  return {
    tasks,
    deadlines: spaces.flatMap(space => demo[space].deadlines.map((item, index) => ({
      id: 'deadline-' + space + '-' + index, space, title: item.label,
      day: '2026-' + dates[item.month as keyof typeof dates] + '-' + String(item.day).padStart(2, '0'),
    }))),
    completions: [],
  };
}
