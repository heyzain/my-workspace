import { useRef, useState } from 'react';
import { addEntry, changeProject, type Project, type ProjectState } from './model';
import { loadProjects, saveProjects } from './repository';

const unavailable = 'Changes could not be saved to this device. Existing saved data has not been overwritten.';

export function useProjects() {
  const [initial] = useState(loadProjects);
  const [state, setState] = useState(initial.state);
  const [error, setError] = useState(initial.blocked ? unavailable : '');
  const current = useRef(initial.state);

  function update(change: (state: ProjectState) => ProjectState) {
    if (initial.blocked) return false;
    const next = change(current.current);
    try {
      saveProjects(next);
    } catch {
      setError(unavailable);
      return false;
    }
    current.current = next;
    setState(next);
    setError('');
    return true;
  }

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
