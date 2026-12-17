import { ArrowRight, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Project } from '../projects/model';
import { demo } from './demo';
import { PageHeading } from '../ui/PageHeading';
import type { Page, Space } from '../shell/navigation';
import { TaskRow, type TaskActions } from '../agenda/TaskRow';
import { DeadlineList } from '../agenda/DeadlineList';
import type { Task, Deadline } from '../agenda/model';
import type { AgendaForm } from '../agenda/AgendaDialog';

const dateFormat = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const focusLabel = 'Today\u2019s Focus';

interface Props {
  space: Space; onNavigate: (page: Page) => void; projects: readonly Project[]; resume?: ReactNode;
  onOpen: (id: string) => void; onNew: () => void; onLog: () => void;
  focus: readonly Task[]; deadlines: readonly Deadline[]; today: string; taskActions: TaskActions;
  onAgendaForm: (form: AgendaForm) => void; projectName: (id: string) => string;
}

export function HomeView({ space, onNavigate, projects, resume, onOpen, onNew, onLog,
  focus, deadlines, today, taskActions, onAgendaForm, projectName }: Props) {
  const { recent } = demo[space];
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning.' : hour < 18 ? 'Good afternoon.' : 'Good evening.';
  return <div className="pg">
    <PageHeading title={greeting} subtitle={dateFormat.format(now) + ' \u00b7 Pick up where you left off.'} />
    <div className="split">
      <section>
        {resume ?? <div className="empty">Start here: create your first project. <button type="button" className="pri" onClick={onNew}>Create a project</button></div>}
        <section className="focus" aria-label={focusLabel}>
          <div className="ph"><h3 className="ser h3">{focusLabel}</h3><span className="mut">{focus.filter(task => task.status !== 'done').length} to do</span>
            <div className="r">
              <button className="lnk" type="button" onClick={() => onAgendaForm({ kind: 'addTask' })}><Plus className="ic" />Add</button>
              <button className="lnk" type="button" onClick={() => onNavigate('day')}>Open My Day <ArrowRight className="ic" /></button>
            </div>
          </div>
          {focus.length ? focus.map(task => <TaskRow key={task.id} task={task} projectName={projectName(task.projectId)} today={today} actions={taskActions} />)
            : <p className="mut">Nothing planned for today.</p>}
        </section>
        <p className="mut recent-progress">{recent && 'Recent progress: ' + recent + ' '}
          <button className="lnk" type="button" onClick={onLog}>Work Log</button></p>
      </section>
      <aside>
        <div className="ph"><h3 className="ser h3">Active projects</h3><div className="r">
          <button className="lnk" type="button" aria-label="New project" onClick={onNew}><Plus className="ic" /></button>
        </div></div>
        {projects.map(project => <button type="button" className="pj" key={project.id} onClick={() => onOpen(project.id)}>
          <span className="mono" style={{ backgroundColor: project.color }}>{project.name[0]}</span>
          <span><b className="project-name">{project.name}</b><br /><span className="mut project-description">{project.detail}</span></span>
        </button>)}
        <div className="ph upcoming"><h3 className="ser h3">Upcoming</h3><div className="r">
          <button className="lnk" type="button" aria-label="Add deadline" onClick={() => onAgendaForm({ kind: 'addDeadline' })}><Plus className="ic" /></button>
        </div></div>
        <DeadlineList deadlines={deadlines} onForm={onAgendaForm} />
      </aside>
    </div>
  </div>;
}
