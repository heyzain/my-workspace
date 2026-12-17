import { type Entry, type Project, type ProjectState, type Session } from './model';

const fields = ['id', 'name', 'detail', 'color', 'task', 'last', 'next'] as const;
type Data = Record<string, unknown>;
const record = (value: unknown): value is Data => typeof value === 'object' && value !== null && !Array.isArray(value);
const isProject = (value: unknown): value is Project => record(value)
  && fields.every(field => typeof value[field] === 'string')
  && (value.space === 'work' || value.space === 'personal')
  && Array.isArray(value.resources) && value.resources.every(resource => typeof resource === 'string');
const isEntry = (value: unknown): value is Entry => record(value)
  && typeof value.id === 'string' && typeof value.projectId === 'string'
  && typeof value.at === 'number' && Number.isFinite(value.at) && typeof value.note === 'string';
const isSession = (value: unknown): value is Session => record(value)
  && typeof value.projectId === 'string' && typeof value.startedAt === 'number'
  && (value.timerAt === undefined || typeof value.timerAt === 'number');

export function decodeProjects(parsed: unknown): ProjectState | undefined {
  if (!record(parsed) || !Array.isArray(parsed.projects) || !parsed.projects.every(isProject)
    || !record(parsed.selected) || !Array.isArray(parsed.history) || !parsed.history.every(isEntry)
    || (parsed.session !== null && !isSession(parsed.session))) return;
  const selected: ProjectState['selected'] = {};
  for (const space of ['work', 'personal'] as const) {
    const id = parsed.selected[space];
    if (typeof id === 'string') selected[space] = id;
  }
  return { projects: parsed.projects, selected, history: parsed.history, session: parsed.session };
}
