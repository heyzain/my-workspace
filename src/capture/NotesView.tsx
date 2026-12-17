import { Plus } from 'lucide-react';
import { PageHeading } from '../ui/PageHeading';
import type { Project } from '../projects/model';
import type { Note } from './model';

interface Props {
  notes: readonly Note[]; selected?: Note; projects: readonly Project[];
  onNew: () => void; onSelect: (id: string) => void; onDelete: (note: Note) => void;
  onEdit: (note: Note, changes: Partial<Pick<Note, 'title' | 'body' | 'projectId'>>) => void;
}

export function NotesView({ notes, selected, projects, onNew, onSelect, onDelete, onEdit }: Props) {
  return <section className="pg">
    <PageHeading title="Notes" subtitle="Write freely and link a note to a project."
      actions={<button className="pri" type="button" onClick={onNew}><Plus className="ic" />New note</button>} />
    <div className="split">
      <section><div className="panel note-edit">
        {selected ? <>
          <input className="ser note-title" aria-label="Note title" placeholder="Untitled" value={selected.title}
            onChange={event => onEdit(selected, { title: event.target.value })} />
          <select className="note-project" aria-label="Linked project"
            value={projects.some(project => project.id === selected.projectId) ? selected.projectId : ''}
            onChange={event => onEdit(selected, { projectId: event.target.value })}>
            <option value="">No project</option>
            {projects.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}
          </select>
          <textarea rows={14} className="note-body" aria-label="Note body" value={selected.body}
            onChange={event => onEdit(selected, { body: event.target.value })} />
          <button className="ghost" type="button" onClick={() => onDelete(selected)}>Delete note</button>
        </> : <p className="mut">Create a note to start writing.</p>}
      </div></section>
      <aside><div className="ph"><h3 className="ser h3">All notes</h3></div>
        <div className="nl">{notes.length ? notes.map(note => <button type="button" key={note.id}
          className={note.id === selected?.id ? 'on' : ''} aria-pressed={note.id === selected?.id} onClick={() => onSelect(note.id)}>
          <b>{note.title || 'Untitled'}</b><br /><small>{note.body.slice(0, 40)}</small>
        </button>) : <p className="mut">No notes yet.</p>}</div>
      </aside>
    </div>
  </section>;
}
