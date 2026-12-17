import { Archive, Check, Pencil, Sun, X } from 'lucide-react';
import { placementOf, type Task, type TaskStatus } from './model';

export interface TaskActions {
  toggle: (task: Task) => void; edit: (task: Task) => void; remove: (task: Task) => void;
  move: (task: Task) => void; cycle: (task: Task) => void;
}

export const statusLabels: Record<TaskStatus, string> = { planned: 'Planned', progress: 'In Progress', done: 'Done' };

export function TaskRow({ task, projectName, today, actions }: {
  task: Task; projectName: string; today: string; actions: TaskActions;
}) {
  const done = task.status === 'done';
  const placement = placementOf(task, today);
  const carry = !done && task.plannedFor !== null && task.plannedFor < today;
  return <div className={'row' + (done ? ' dn' : '')}>
    <button className="cb" type="button" aria-label={(done ? 'Reopen ' : 'Complete ') + task.title}
      onClick={() => actions.toggle(task)}>{done && <Check className="ic" />}</button>
    <div className="tt"><b>{task.title}</b><small>{projectName}{carry ? ' · ↩ Carried over'
      : placement === 'tomorrow' ? ' · Tomorrow' : placement === 'backlog' ? ' · Backlog' : ''}</small></div>
    <button className={'st ' + task.status} type="button" onClick={() => actions.cycle(task)}
      aria-label={'Change status for ' + task.title}>{statusLabels[task.status]}</button>
    <button className="xb" type="button" aria-label={'Edit ' + task.title} onClick={() => actions.edit(task)}><Pencil className="ic" /></button>
    <button className="xb" type="button" aria-label={placement === 'today' ? 'Move to backlog' : 'Add to My Day'}
      onClick={() => actions.move(task)}>{placement === 'today' ? <Archive className="ic" /> : <Sun className="ic" />}</button>
    <button className="xb" type="button" aria-label={'Delete ' + task.title} onClick={() => actions.remove(task)}><X className="ic" /></button>
  </div>;
}
