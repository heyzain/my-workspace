import { ArrowLeft, Plus, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { TaskRow, type TaskActions } from '../agenda/TaskRow';
import type { Note } from '../capture/model';
import type { Task } from '../agenda/model';
import { PageHeading } from '../ui/PageHeading';
import type { Entry, Project } from './model';
import type { ProjectForm } from './ProjectDialog';

interface Props {
  projects: readonly Project[]; active?: Project; history: readonly Entry[];
  onOpen: (id: string) => void; onBack: () => void; onForm: (form: ProjectForm) => void;
  tasks: readonly Task[]; today: string; taskActions: TaskActions; onAddTask: (id: string) => void;
  notes: readonly Note[]; onNote: (id: string) => void; onAddNote: (projectId: string) => void;
  onRemoveResource: (project: Project, resource: string) => void;
  resume: (project: Project) => ReactNode;
}
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export function ProjectsView({ projects, active, history, onOpen, onBack, onForm, onRemoveResource, resume, tasks, today, taskActions, onAddTask, notes, onNote, onAddNote }: Props) {
  if (!active) return <div className="pg col">
    <PageHeading title="Projects" subtitle="Each project is a working space with tasks, notes, resources and saved progress."
      actions={<button className="pri" type="button" onClick={() => onForm({ kind: 'new' })}><Plus className="ic" />New project</button>} />
    <div className="grid">
      {projects.map(project => <button key={project.id} className="card2 project-card" type="button" onClick={() => onOpen(project.id)}>
        <span className="mono" style={{ backgroundColor: project.color }}>{project.name[0]}</span>
        <b>{project.name}</b><span className="mut">{project.detail}</span>
      </button>)}
      <button type="button" className="card2 new" onClick={() => onForm({ kind: 'new' })}>New project</button>
    </div>
  </div>;

  const entries = history.filter(entry => entry.projectId === active.id).slice(-12).reverse();
  const projectTasks = tasks.filter(task => task.projectId === active.id);
  const projectNotes = notes.filter(note => note.projectId === active.id);
  return <div className="pg col">
    <button className="lnk all-projects" type="button" onClick={onBack}><ArrowLeft className="ic" />All projects</button>
    <PageHeading title={active.name} subtitle={active.detail} actions={<>
      <button type="button" className="ghost" onClick={() => onForm({ kind: 'edit', project: active })}>Edit</button>
      <button type="button" className="ghost" onClick={() => onForm({ kind: 'delete', project: active })}>Delete</button>
    </>} />
    {resume(active)}
    <div className="res project-resources">
      <span className="sm">Open resources</span>
      {active.resources.map(resource => <span key={resource} className="ch">{resource}</span>)}
      <button type="button" className="ch" onClick={() => onForm({ kind: 'resource', project: active })}><Plus className="ic" />Add</button>
    </div>
    <details className="panel" open><summary>Tasks <small>{projectTasks.filter(task => task.status !== 'done').length} open</small></summary>
      {projectTasks.length ? projectTasks.map(task => <TaskRow key={task.id} task={task} today={today} projectName={active.name} actions={taskActions} />) : <p className="mut">No tasks yet.</p>}
      <button type="button" className="ghost project-edit-context" onClick={() => onAddTask(active.id)}>Add task</button>
    </details>
    <details className="panel"><summary>Notes <small>{projectNotes.length}</small></summary>
      {projectNotes.length ? projectNotes.map(note => <button className="pj" type="button" key={note.id} onClick={() => onNote(note.id)}>
        <b>{note.title || 'Untitled'}</b>
      </button>) : <p className="mut">No notes yet.</p>}
      <button type="button" className="ghost project-edit-context" onClick={() => onAddNote(active.id)}>New note</button>
    </details>
    <details className="panel"><summary>History <small>{entries.length}</small></summary>
      {entries.length ? entries.map(entry => <div className="row" key={entry.id}>
        <small className="mut">{dateFormat.format(entry.at)}</small><b>{entry.note}</b>
      </div>) : <p className="mut">Nothing logged yet.</p>}
    </details>
    <details className="panel"><summary>Edit saved context</summary>
      <button type="button" className="ghost project-edit-context" onClick={() => onForm({ kind: 'context', project: active })}>Edit context</button>
      {active.resources.map(resource => <div key={resource} className="up"><b>{resource}</b>
        <button type="button" className="xb" aria-label={'Remove ' + resource} onClick={() => onRemoveResource(active, resource)}><X className="ic" /></button></div>)}
    </details>
  </div>;
}
