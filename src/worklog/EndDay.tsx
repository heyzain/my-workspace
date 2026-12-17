import { useState } from 'react';
import { X } from 'lucide-react';
import { offsetDay, placementOf, type Completion, type Deadline, type Placement, type Task } from '../agenda/model';
import type { Project } from '../projects/model';

interface Props {
  today: string; focus: readonly Task[]; tasks: readonly Task[]; deadlines: readonly Deadline[];
  completed: readonly Completion[]; resumedCount: number; logCount: number; reflection: string;
  nextProjects: readonly Project[];
  projectName: (id: string) => string;
  onReflection: (text: string) => void; onPlacement: (task: Task, when: Placement) => void;
  onPlan: () => void; onNextAction: (id: string, value: string) => void; onFinish: () => void;
}

const steps = ['Review', 'Carry forward', 'Tomorrow'] as const;
const placements = [['today', 'Carry over'], ['tomorrow', 'Tomorrow'], ['backlog', 'Backlog']] as const;

export function EndDay({ today, focus, tasks, deadlines, completed, resumedCount, logCount, reflection, nextProjects,
  projectName, onReflection, onPlacement, onPlan, onNextAction, onFinish }: Props) {
  const [step, setStep] = useState(0);
  const [candidates] = useState(() => focus.filter(task => task.status !== 'done').map(task => task.id));
  const unfinished = tasks.filter(task => candidates.includes(task.id) && task.status !== 'done');
  const tomorrow = offsetDay(today, 1);
  const planned = tasks.filter(task => task.plannedFor === tomorrow && task.status !== 'done');
  const upcoming = deadlines.filter(deadline => deadline.day === tomorrow);

  return <>
    <div className="strip end-day-steps" role="group" aria-label="End Day steps">{steps.map((label, index) =>
      <button type="button" key={label} className={step === index ? 'on' : ''} aria-pressed={step === index} onClick={() => setStep(index)}>
        <small>Step {index + 1}</small><b>{label}</b>
      </button>)}</div>
    {step === 0 ? <>
      <section className="panel"><h3 className="ser h3">Today at a glance</h3>
        <p className="mut">{completed.length} completed · {resumedCount} resumed · {logCount} log entries</p>
        {completed.map(entry => <div className="row" key={entry.id}><b>{entry.title}</b></div>)}
      </section>
      <section className="panel reflection-panel"><h3 className="ser h3">Reflection</h3>
        <textarea rows={3} aria-label="Reflection" placeholder="One line about today…" value={reflection}
          onChange={event => onReflection(event.target.value)} />
      </section>
    </> : step === 1 ? <>
      <section className="panel"><h3 className="ser h3">Unfinished tasks</h3>
        {unfinished.length ? unfinished.map(task => <div className="row" key={task.id}>
          <div className="tt"><b>{task.title}</b><small>{projectName(task.projectId)}</small></div>
          {placements.map(([value, label]) => <button key={value} type="button" className={'ch ' + (placementOf(task, today) === value ? 'on' : '')}
            aria-pressed={placementOf(task, today) === value} onClick={() => onPlacement(task, value)}>{label}</button>)}
        </div>) : <p className="mut">Everything is done.</p>}
      </section>
      <section className="panel"><h3 className="ser h3">Next step per project</h3>
        {nextProjects.length ? nextProjects.map(project => <label key={project.id}>{project.name}
          <input defaultValue={project.next} onBlur={event => { const value = event.target.value.trim(); if (value && value !== project.next) onNextAction(project.id, value); }} />
        </label>) : <p className="mut">Log work with @project to set its next step here.</p>}
      </section>
    </> : <>
      <div className="add"><button type="button" className="pri" onClick={onPlan}>Plan for tomorrow</button></div>
      <section className="panel"><h3 className="ser h3">Planned for tomorrow</h3>
        {planned.length ? planned.map(task => <div className="row" key={task.id}>
          <div className="tt"><b>{task.title}</b><small>{projectName(task.projectId)}</small></div>
          <button type="button" className="xb" aria-label={'Remove ' + task.title + ' from tomorrow'} onClick={() => onPlacement(task, 'backlog')}><X className="ic" /></button>
        </div>) : <p className="mut">Nothing yet. Carried-over tasks will also appear tomorrow.</p>}
      </section>
      <section className="panel"><h3 className="ser h3">Due tomorrow</h3>
        {upcoming.length ? upcoming.map(item => <div className="row" key={item.id}><b>{item.title}</b></div>)
          : <p className="mut">No deadlines.</p>}
      </section>
    </>}
    <div className="btns end-day-actions"><button type="button" className="ghost" disabled={step === 0}
      onClick={() => setStep(step - 1)}>Back</button>
      {step < 2 ? <button type="button" className="pri" onClick={() => setStep(step + 1)}>Next</button>
        : <button type="button" className="pri" onClick={onFinish}>Finish and end day</button>}
    </div>
  </>;
}
