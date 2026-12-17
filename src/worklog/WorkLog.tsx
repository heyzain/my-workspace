import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Completion } from '../agenda/model';
import type { Project } from '../projects/model';
import type { Entry as ProjectEntry } from '../projects/model';
import type { LogEntry } from './useWorkLog';

const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
type DisplayEntry = { id: string; at: number; text: string; projectId?: string; manual?: LogEntry };

interface Props {
  editable: boolean; manual: readonly LogEntry[]; completed: readonly Completion[];
  activity: readonly ProjectEntry[]; projects: readonly Project[];
  onAdd: (text: string) => boolean; onRemove: (entry: LogEntry) => boolean; onProject: (id: string) => void;
}

export function WorkLog({ editable, manual, completed, activity, projects, onAdd, onRemove, onProject }: Props) {
  const [input, setInput] = useState('');
  const [tag, setTag] = useState('');
  const entries: DisplayEntry[] = [
    ...manual.map(item => ({ ...item, manual: item })),
    ...completed.map(item => ({ id: item.id, at: item.at, text: 'Completed: ' + item.title })),
    ...activity.map(item => ({ ...item, text: item.note })),
  ].sort((a, b) => b.at - a.at);
  const visible = tag ? entries.filter(entry => entry.manual?.tags.includes(tag)) : entries;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (onAdd(input)) setInput('');
  }
  return <>
    {editable && <form className="add" onSubmit={submit}>
      <input aria-label="Work Log entry" placeholder="What are you working on? Use @EventSeat and #bug"
        value={input} onChange={event => setInput(event.target.value)} required />
      <button type="submit" className="pri">Add to log</button>
    </form>}
    {tag && <p className="mut">Filtered by #{tag} <button type="button" className="lnk" onClick={() => setTag('')}>Clear</button></p>}
    <section className="panel" aria-label="Logged work">
      <h3 className="ser h3">Work Log</h3>
      {visible.length ? visible.map(entry => {
        const project = projects.find(item => item.id === entry.projectId);
        return <div className="row" key={entry.id}>
          <small className="mut log-time">{time.format(entry.at)}</small>
          <div className="tt"><b>{entry.text}</b><small className="log-tags">
            {project && <button type="button" className="lnk" onClick={() => onProject(project.id)}>@{project.name}</button>}
            {entry.manual?.tags.map(label => <button type="button" className="lnk" key={label}
              aria-pressed={tag === label} onClick={() => setTag(tag === label ? '' : label)}>#{label}</button>)}
          </small></div>
          {editable && entry.manual && <button type="button" className="xb" aria-label={'Delete entry ' + entry.text}
            onClick={() => entry.manual && onRemove(entry.manual)}><X className="ic" /></button>}
        </div>;
      }) : <p className="mut">Nothing logged yet.</p>}
    </section>
  </>;
}
