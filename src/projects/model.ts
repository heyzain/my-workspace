import type { Space } from '../shell/navigation';
import { demo } from '../home/demo';

export interface Project {
  id: string; space: Space; name: string; detail: string; color: string;
  task: string; last: string; next: string; resources: readonly string[];
}

export interface Session { projectId: string; startedAt: number; timerAt?: number }
export interface Entry { id: string; projectId: string; at: number; note: string }
export interface ProjectState {
  projects: readonly Project[];
  selected: Partial<Record<Space, string>>;
  session: Session | null;
  history: readonly Entry[];
}

const colors = ['#2F6FDB', '#B4437A', '#7A4DD8', '#9A5B00', '#4A6FA5', '#8A5A2B'] as const;
export const createInitialState = (): ProjectState => ({
  projects: (['work', 'personal'] as const).flatMap(space =>
    demo[space].projects.map((p, index) => ({ ...p, space, id: space + '-' + index }))),
  selected: {},
  session: null,
  history: [],
});

export function chooseProject(state: ProjectState, space: Space, visible: readonly Project[]) {
  return visible.find(p => p.id === state.selected[space]) ?? visible[0];
}

export function newProject(state: ProjectState, space: Space, name: string, description: string): Project {
  return {
    id: crypto.randomUUID(), space, name, detail: description || 'New working space.',
    color: colors[state.projects.length % colors.length], task: 'First task',
    last: 'Project created.', next: 'Decide the first step.', resources: [],
  };
}

export function changeProject(state: ProjectState, id: string, changes: Partial<Omit<Project, 'id' | 'space'>>) {
  return { ...state, projects: state.projects.map(project => project.id === id ? { ...project, ...changes } : project) };
}

export function addEntry(state: ProjectState, projectId: string, note: string): ProjectState {
  return { ...state, history: [...state.history, { projectId, note, at: Date.now(), id: crypto.randomUUID() }] };
}
