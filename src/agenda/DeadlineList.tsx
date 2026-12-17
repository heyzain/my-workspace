import { Pencil, X } from 'lucide-react';
import type { AgendaForm } from './AgendaDialog';
import type { Deadline } from './model';

const month = new Intl.DateTimeFormat('en-US', { month: 'short' });
export function DeadlineList({ deadlines, onForm }: { deadlines: readonly Deadline[]; onForm: (form: AgendaForm) => void }) {
  if (!deadlines.length) return <p className="mut">No deadlines.</p>;
  return <>{deadlines.map(deadline => {
    const date = new Date(deadline.day + 'T12:00:00');
    return <div className="up" key={deadline.id}>
      <time className="dt" dateTime={deadline.day}><span className="cap2">{month.format(date)}</span><span className="ser">{date.getDate()}</span></time>
      <b>{deadline.title}</b>
      <button className="xb" type="button" aria-label={'Edit deadline ' + deadline.title}
        onClick={() => onForm({ kind: 'editDeadline', deadline })}><Pencil className="ic" /></button>
      <button className="xb" type="button" aria-label={'Remove deadline ' + deadline.title}
        onClick={() => onForm({ kind: 'deleteDeadline', deadline })}><X className="ic" /></button>
    </div>;
  })}</>;
}
