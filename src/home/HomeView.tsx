import { Archive, ArrowRight, Pencil, Plus, X } from 'lucide-react';
import { demo } from './demo';
import { PageHeading } from '../ui/PageHeading';
import type { Page, Space } from '../shell/navigation';

type Project = typeof demo.work.projects[number];
type Task = typeof demo.work.tasks[number];

function ResumeCard({ project }: { project: Project }) {
  return <div className="hero">
    <div>
      <div className="resume-label"><span className="cap2">Continue working</span>
        <span className="chip" style={{ backgroundColor: project.color }}>{project.name}</span></div>
      <h2 className="ser resume-title">{project.task}</h2>
      <div className="th">
        <div className="tr"><i className="previous-dot" /><div><span className="sm">Last progress</span>{project.last}</div></div>
        <div className="tr"><i className="next-dot" /><div><span className="sm next-label">Next action</span>
          <strong className="next-text">{project.next}</strong></div></div>
      </div>
    </div>
    <div className="resume-actions">
      <div className="sbox"><span className="sm">Reopens with</span>{project.resources.join(' · ') || 'Nothing saved yet'}</div>
      <button className="pri resume-button" type="button" disabled>Resume Work <ArrowRight className="ic" /></button>
    </div>
  </div>;
}

function FocusRow({ task }: { task: Task }) {
  return <div className="row">
    <button className="cb" type="button" aria-label={'Complete ' + task.title} disabled />
    <div className="tt"><b>{task.title}</b><small>{task.project}{task.carry ? ' · ↩ Carried over' : ''}</small></div>
    <span className={'st ' + task.status}>{task.status === 'progress' ? 'In Progress' : 'Planned'}</span>
    <button className="xb" type="button" aria-label="Edit task" disabled><Pencil className="ic" /></button>
    <button className="xb" type="button" aria-label="Move to backlog" disabled><Archive className="ic" /></button>
    <button className="xb" type="button" aria-label="Delete task" disabled><X className="ic" /></button>
  </div>;
}

const dateFormat = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

export function HomeView({ space, onNavigate }: { space: Space; onNavigate: (page: Page) => void }) {
  const { projects, tasks, deadlines, recent } = demo[space];
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning.' : hour < 18 ? 'Good afternoon.' : 'Good evening.';
  return <div className="pg">
    <PageHeading title={greeting} subtitle={dateFormat.format(now) + ' · Pick up where you left off.'} />
    <div className="split">
      <section>
        {projects[0] && <ResumeCard project={projects[0]} />}
        <section className="focus" aria-label="Today’s Focus">
          <div className="ph"><h3 className="ser h3">Today’s Focus</h3><span className="mut">{tasks.length} to do</span>
            <div className="r">
              <button className="lnk" type="button" disabled><Plus className="ic" />Add</button>
              <button className="lnk" type="button" onClick={() => onNavigate('day')}>Open My Day <ArrowRight className="ic" /></button>
            </div>
          </div>
          {tasks.map(task => <FocusRow key={task.title} task={task} />)}
        </section>
        <p className="mut recent-progress">{recent && 'Recent progress: ' + recent + ' '}
          <button className="lnk" type="button" onClick={() => onNavigate('day')}>Work Log</button></p>
      </section>
      <aside>
        <div className="ph"><h3 className="ser h3">Active projects</h3><div className="r">
          <button className="lnk" type="button" aria-label="New project" disabled><Plus className="ic" /></button>
        </div></div>
        {projects.map(project => <button type="button" className="pj" key={project.name} onClick={() => onNavigate('projects')}>
          <span className="mono" style={{ backgroundColor: project.color }}>{project.name[0]}</span>
          <span><b className="project-name">{project.name}</b><br /><span className="mut project-description">{project.detail}</span></span>
        </button>)}
        <div className="ph upcoming"><h3 className="ser h3">Upcoming</h3><div className="r">
          <button className="lnk" type="button" aria-label="Add deadline" disabled><Plus className="ic" /></button>
        </div></div>
        {deadlines.map(({ month, day, label }) => <div className="up" key={label}>
          <div className="dt"><div className="cap2">{month}</div><div className="ser">{day}</div></div><b>{label}</b>
          <button className="xb" type="button" aria-label="Edit deadline" disabled><Pencil className="ic" /></button>
          <button className="xb" type="button" aria-label="Remove deadline" disabled><X className="ic" /></button>
        </div>)}
      </aside>
    </div>
  </div>;
}
