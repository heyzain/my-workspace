import { workspaceKeys } from '../storage/keys';
import { useLocalRecord } from '../storage/useLocalRecord';
import { addEntry, changeProject, createInitialState, type Project } from './model';
import { decodeProjects } from './repository';

const unavailable = 'Changes could not be saved to this device. Existing saved data has not been overwritten.';

export function useProjects() {
  const { state, update, error } = useLocalRecord({ key: workspaceKeys.projects,
    seed: createInitialState, decode: decodeProjects, errorMessage: unavailable });

  function start(project: Project) {
    return update(state => {
      const previous = state.session;
      const base = previous?.timerAt ? addEntry(state, previous.projectId, 'Timer stopped when another project was resumed.') : state;
      return addEntry({ ...base, selected: { ...base.selected, [project.space]: project.id },
        session: { projectId: project.id, startedAt: Date.now() } }, project.id, 'Resumed: ' + project.task);
    });
  }

  function checkpoint(project: Project, note: string) {
    return update(state => addEntry(changeProject(state, project.id, { last: note }), project.id, 'Checkpoint: ' + note));
  }

  function stop(project: Project, last: string, next: string) {
    return update(state => {
      const edited = changeProject(state, project.id, { last: last || project.last, next });
      return addEntry({ ...edited, session: null }, project.id, 'Saved next action: ' + next);
    });
  }

  function toggleTimer() {
    return update(state => {
      if (!state.session) return state;
      const { projectId, startedAt, timerAt } = state.session;
      if (timerAt === undefined) return { ...state, session: { projectId, startedAt, timerAt: Date.now() } };
      const minutes = Math.max(1, Math.round((Date.now() - timerAt) / 60_000));
      return addEntry({ ...state, session: { projectId, startedAt } }, projectId, 'Timer: ' + minutes + ' min');
    });
  }

  return { state, error, update, start, checkpoint, stop, toggleTimer };
}
