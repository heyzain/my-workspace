import { useState } from 'react';
import { PageHeading } from '../ui/PageHeading';
import type { AgendaForm } from './AgendaDialog';
import { offsetDay, placementOf, type Completion, type Task } from './model';
import { TaskRow, type TaskActions } from './TaskRow';

export type DayTab = 'plan' | 'log';

interface Props {
  today: string; tasks: readonly Task[]; focus: readonly Task[]; completions: readonly Completion[];
  tab: DayTab; onTab: (tab: DayTab) => void; onForm: (form: AgendaForm) => void;
  actions: TaskActions; projectName: (id: string) => string;
}
const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
const heading = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const clock = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

export function DayView({ today, tasks, focus, completions, tab, onTab, onForm, actions, projectName }: Props) {
  const [selected, setSelected] = useState<string>();
  const day = selected ?? today;
  const isToday = day === today;
  const entries = completions.filter(entry => entry.day === day).slice().reverse();
  const backlog = tasks.filter(task => task.plannedFor === null && task.status !== 'done');
  const tomorrow = tasks.filter(task => placementOf(task, today) === 'tomorrow' && task.status !== 'done');
  const row = (task: Task) => <TaskRow key={task.id} task={task} today={today} projectName={projectName(task.projectId)} actions={actions} />;
  const strip = Array.from({ length: 7 }, (_, index) => offsetDay(today, index - 6));
  return <div className="pg col">
    <PageHeading title={isToday ? 'My Day' : heading.format(new Date(day + 'T12:00:00'))}
      subtitle={isToday ? heading.format(new Date(day + 'T12:00:00')) : 'Past day · read only'} />
    <div className="strip" role="group" aria-label="Recent days">
      {strip.map(date => {
        const time = new Date(date + 'T12:00:00');
        return <button type="button" key={date} aria-pressed={day === date} className={day === date ? 'on' : ''}
          aria-label={heading.format(time)} onClick={() => setSelected(date === today ? undefined : date)}>
          <small>{weekday.format(time)}</small><b>{time.getDate()}</b>{completions.some(entry => entry.day === date) && <i />}
        </button>;
      })}
    </div>
    {isToday && <div className="tabs" role="group" aria-label="My Day views">
      <button type="button" className={tab === 'plan' ? 'on' : ''} onClick={() => onTab('plan')}>Plan</button>
      <button type="button" className={tab === 'log' ? 'on' : ''} onClick={() => onTab('log')}>Work Log</button>
    </div>}
    {isToday && tab === 'plan' ? <>
      <div className="add">
        <button type="button" className="pri" onClick={() => onForm({ kind: 'addTask' })}>Add task</button>
        <button type="button" className="ghost" onClick={() => onForm({ kind: 'addTask', placement: 'tomorrow' })}>Plan for tomorrow</button>
      </div>
      <section className="panel" aria-label="Today’s plan">{focus.length ? focus.map(row) : <p className="mut">Nothing planned yet.</p>}</section>
      {backlog.length > 0 && <section aria-label="Backlog"><h3 className="ser h3 agenda-subheading">Backlog</h3>
        <div className="panel">{backlog.map(row)}</div></section>}
      <p className="mut agenda-subheading">Tomorrow: {tomorrow.length} planned.</p>
      {tomorrow.length > 0 && <div className="panel">{tomorrow.map(row)}</div>}
    </> : <section className="panel" aria-label="Completed work">
      <h3 className="ser h3">Work Log</h3>{entries.length ? entries.map(entry => <div className="row" key={entry.id}>
        <small className="mut">{clock.format(entry.at)}</small><b>Completed: {entry.title}</b>
      </div>) : <p className="mut">Nothing logged yet.</p>}
    </section>}
  </div>;
}
