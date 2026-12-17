import { useState } from 'react';
import type { Space } from '../shell/navigation';
import type { FormValues } from '../ui/FormDialog';
import type { AgendaForm } from './AgendaDialog';
import type { TaskActions } from './TaskRow';
import { changeTaskStatus, dateFor, visibleToday, type Placement, type Task, type TaskStatus } from './model';
import { useAgenda } from './useAgenda';

export function useAgendaFlow(space: Space) {
  const agenda = useAgenda();
  const [form, setForm] = useState<AgendaForm | null>(null);
  const { state, today, update } = agenda;
  const tasks = state.tasks.filter(task => task.space === space);
  const deadlines = state.deadlines.filter(item => item.space === space).sort((a, b) => a.day.localeCompare(b.day));
  const completions = state.completions.filter(entry => entry.space === space);
  const focus = tasks.filter(task => visibleToday(task, today));
  const cycle: Record<TaskStatus, TaskStatus> = { planned: 'progress', progress: 'done', done: 'planned' };
  const actions: TaskActions = {
    toggle: task => update(previous => changeTaskStatus(previous, task, task.status === 'done' ? 'planned' : 'done', today)),
    edit: task => setForm({ kind: 'editTask', task }),
    remove: task => setForm({ kind: 'deleteTask', task }),
    move: task => update(previous => ({ ...previous, tasks: previous.tasks.map(item =>
      item.id === task.id ? { ...item, plannedFor: visibleToday(item, today) ? null : today } : item) })),
    cycle: task => update(previous => changeTaskStatus(previous, task, cycle[task.status], today)),
  };
  function place(task: Task, placement: Placement) {
    return update(previous => ({ ...previous, tasks: previous.tasks.map(item =>
      item.id === task.id ? { ...item, plannedFor: dateFor(placement, today) } : item) }));
  }
  function submit(values: FormValues) {
    if (!form) return false;
    switch (form.kind) {
      case 'addTask':
      case 'editTask': {
        const original = form.kind === 'editTask' ? form.task : undefined;
        const task: Task = { id: original?.id ?? crypto.randomUUID(), space, title: values.title,
          projectId: values.projectId, plannedFor: dateFor(values.placement as Placement, today),
          status: original?.status ?? 'planned', completedOn: original?.completedOn ?? null };
        return update(previous => {
          const list = original ? previous.tasks.map(item => item.id === task.id ? task : item) : [...previous.tasks, task];
          const next = { ...previous, tasks: list };
          const status = values.status as TaskStatus;
          return task.status === status ? next : changeTaskStatus(next, task, status, today);
        });
      }
      case 'deleteTask':
        return update(previous => ({ ...previous, tasks: previous.tasks.filter(item => item.id !== form.task.id) }));
      case 'addDeadline':
        return update(previous => ({ ...previous, deadlines: [...previous.deadlines, {
          id: crypto.randomUUID(), space, title: values.title, day: values.day,
        }] }));
      case 'editDeadline':
        return update(previous => ({ ...previous, deadlines: previous.deadlines.map(item =>
          item.id === form.deadline.id ? { ...item, title: values.title, day: values.day } : item) }));
      case 'deleteDeadline':
        return update(previous => ({ ...previous, deadlines: previous.deadlines.filter(item => item.id !== form.deadline.id) }));
    }
  }
  return { ...agenda, tasks, deadlines, completions, focus, actions, place, form, setForm, submit };
}
