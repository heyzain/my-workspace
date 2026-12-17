import { useState } from 'react';
import { PageHeading } from '../ui/PageHeading';
import type { AgendaForm } from './AgendaDialog';
import { localDay, offsetDay, placementOf, type Completion, type Deadline, type Placement, type Task } from './model';
import { TaskRow, type TaskActions } from './TaskRow';
import { WorkLog } from '../worklog/WorkLog';
import { EndDay } from '../worklog/EndDay';
import type { WorkLogFlow } from '../worklog/useWorkLog';
import type { Entry as ProjectEntry, Project } from '../projects/model';

export type DayTab = 'plan' | 'log' | 'end';

interface Props {
  today: string; tasks: readonly Task[]; focus: readonly Task[]; completions: readonly Completion[];
  tab: DayTab; onTab: (tab: DayTab) => void; onForm: (form: AgendaForm) => void;
  actions: TaskActions; projectName: (id: string) => string;
  deadlines: readonly Deadline[]; projects: readonly Project[]; projectActivity: readonly ProjectEntry[];
  workLog: WorkLogFlow; onProject: (id: string) => void; onPlacement: (task: Task, placement: Placement) => void;
  onNextAction: (id: string, value: string) => void;
}
const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
const heading = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

export function DayView({ today, tasks, focus, completions, tab, onTab, onForm, actions, projectName, deadlines,
  projects, projectActivity, workLog, onProject, onPlacement, onNextAction }: Props) {
  const [selected, setSelected] = useState<string>();
  const day = selected ?? today;
  const isToday = day === today;
  const completed = completions.filter(entry => entry.day === day);
  const manual = workLog.entries.filter(entry => entry.day === day);
  const activity = projectActivity.filter(entry => localDay(new Date(entry.at)) === day && projects.some(project => project.id === entry.projectId));
  const review = workLog.reviews.find(item => item.day === day);
  const backlog = tasks.filter(task => task.plannedFor === null && task.status !== 'done');
  const tomorrow = tasks.filter(task => placementOf(task, today) === 'tomorrow' && task.status !== 'done');
  const row = (task: Task) => <TaskRow key={task.id} task={task} today={today} projectName={projectName(task.projectId)} actions={actions} />;
  const strip = Array.from({ length: 7 }, (_, index) => offsetDay(today, index - 6));
  const dayTitle = heading.format(new Date(day + 'T12:00:00'));
  const touched = new Set([...manual, ...activity].map(entry => entry.projectId));

  return <div className="pg col">
    <PageHeading title={isToday ? 'My Day' : dayTitle} subtitle={isToday ? dayTitle : 'Past day \u00b7 read only'}
      actions={isToday && <button className={tab === 'end' ? 'ghost' : 'pri'} type="button" onClick={() => onTab(tab === 'end' ? 'plan' : 'end')}>
        {review?.closed ? 'Day ended \u2713' : 'End Day'}
      </button>} />
    <div className="strip" role="group" aria-label="Recent days">
      {strip.map(date => {
        const time = new Date(date + 'T12:00:00');
        const logged = [...completions, ...workLog.entries].some(entry => entry.day === date);
        return <button type="button" key={date} aria-pressed={day === date} className={day === date ? 'on' : ''}
          aria-label={heading.format(time)} onClick={() => setSelected(date === today ? undefined : date)}>
          <small>{weekday.format(time)}</small><b>{time.getDate()}</b>{logged && <i />}
        </button>;
      })}
    </div>
    {isToday && tab !== 'end' && <div className="tabs" role="group" aria-label="My Day views">
      <button type="button" className={tab === 'plan' ? 'on' : ''} onClick={() => onTab('plan')}>Plan</button>
      <button type="button" className={tab === 'log' ? 'on' : ''} onClick={() => onTab('log')}>Work Log</button>
    </div>}
    {isToday && tab === 'plan' ? <>
      <div className="add">
        <button type="button" className="pri" onClick={() => onForm({ kind: 'addTask' })}>Add task</button>
        <button type="button" className="ghost" onClick={() => onForm({ kind: 'addTask', placement: 'tomorrow' })}>Plan for tomorrow</button>
      </div>
      <section className="panel" aria-label="Today\u2019s plan">{focus.length ? focus.map(row) : <p className="mut">Nothing planned yet.</p>}</section>
      {backlog.length > 0 && <section aria-label="Backlog"><h3 className="ser h3 agenda-subheading">Backlog</h3>
        <div className="panel">{backlog.map(row)}</div></section>}
      <p className="mut agenda-subheading">Tomorrow: {tomorrow.length} planned.</p>
      {tomorrow.length > 0 && <div className="panel">{tomorrow.map(row)}</div>}
    </> : isToday && tab === 'end' ? <EndDay key={today} today={today} focus={focus} tasks={tasks} deadlines={deadlines}
      completed={completed} resumedCount={activity.filter(item => item.note.startsWith('Resumed:')).length}
      logCount={manual.length + activity.length + completed.length} reflection={review?.reflection ?? ''}
      nextProjects={projects.filter(project => touched.has(project.id))} projectName={projectName}
      onReflection={reflection => workLog.changeReview({ reflection })} onPlacement={onPlacement}
      onPlan={() => onForm({ kind: 'addTask', placement: 'tomorrow' })} onNextAction={onNextAction}
      onFinish={() => { if (workLog.changeReview({ closed: true })) onTab('plan'); }} />
      : <>
        <WorkLog key={day} editable={isToday} manual={manual} completed={completed} activity={activity} projects={projects}
          onAdd={workLog.add} onRemove={workLog.remove} onProject={onProject} />
        {!isToday && <section className="panel"><h3 className="ser h3">Reflection</h3>
          <p>{review?.reflection || 'No reflection saved.'}</p></section>}
      </>}
  </div>;
}
