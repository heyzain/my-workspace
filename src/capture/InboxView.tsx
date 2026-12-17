import { Plus, X } from 'lucide-react';
import { PageHeading } from '../ui/PageHeading';
import type { Capture } from './model';

interface Props {
  items: readonly Capture[]; onCapture: () => void; onTask: (item: Capture) => void;
  onNote: (item: Capture) => void; onDismiss: (item: Capture) => void;
}

export function InboxView({ items, onCapture, onTask, onNote, onDismiss }: Props) {
  return <section className="pg col">
    <PageHeading title="Inbox" subtitle="Captured ideas and tasks waiting to be sorted."
      actions={<button className="pri" type="button" onClick={onCapture}><Plus className="ic" />Quick Capture</button>} />
    <div className="panel">{items.length ? items.map(item => <div className="row inbox-row" key={item.id}>
      <div className="tt"><b>{item.text}</b><small>{item.kind}</small></div>
      <button type="button" className="ghost" onClick={() => onTask(item)}>Make task</button>
      <button type="button" className="ghost" onClick={() => onNote(item)}>Save as note</button>
      <button type="button" className="xb" aria-label={'Dismiss ' + item.text} onClick={() => onDismiss(item)}><X className="ic" /></button>
    </div>) : <p className="mut">Inbox zero. Use Quick Capture to add something.</p>}</div>
  </section>;
}
