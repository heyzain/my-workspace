import { ArrowLeft, Plus, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { demo } from '../home/demo';
import { PageHeading } from '../ui/PageHeading';
import type { Entry, Project } from './model';
import type { ProjectForm } from './ProjectDialog';

interface Props {
  projects: readonly Project[]; active?: Project; history: readonly Entry[];
  onOpen: (id: string) => void; onBack: () => void; onForm: (form: ProjectForm) => void;
  onRemoveResource: (project: Project, resource: string) => void;
  resume: (project: Project) => ReactNode;
}
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const sampleNotes: Readonly<Record<string, readonly string[]>> = {
  'work-0': ['EventSeat API notes'], 'work-1': ['UI spec review checklist'],
};

export function ProjectsView({ projects, active, history, onOpen, onBack, onForm, onRemoveResource, resume }: Props) {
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
  const sampleIndex = /^(work|personal)-(\d+)$/.exec(active.id)?.[2];
  const original = sampleIndex !== undefined ? demo[active.space].projects[Number(sampleIndex)] : undefined;
  const sampleTasks = original ? demo[active.space].tasks.filter(task => task.project.split(' · ')[0] === original.name) : [];
  const notes = sampleNotes[active.id] ?? [];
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
    <details className="panel" open><summary>Tasks <small>{sampleTasks.length} open</small></summary>
      {sampleTasks.length ? sampleTasks.map(task => <div className="row" key={task.title}><b>{task.title}</b></div>) : <p className="mut">No tasks yet.</p>}
    </details>
    <details className="panel"><summary>Notes <small>{notes.length}</small></summary>
      {notes.length ? notes.map(note => <div className="row" key={note}><b>{note}</b></div>) : <p className="mut">No notes yet.</p>}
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
