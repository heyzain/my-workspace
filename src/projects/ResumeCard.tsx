import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Project, Session } from './model';

interface Props {
  project: Project; session: Session | null; onStart: () => void; onCheckpoint: () => void;
  onStop: () => void; onTimer: () => void;
}

function SessionClock({ started }: { started: number }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const elapsed = Math.max(0, Math.floor((now - started) / 1000));
  const time = [Math.floor(elapsed / 60), elapsed % 60].map(n => String(n).padStart(2, '0')).join(':');
  return <b className="ser session-clock">{time}</b>;
}

export function ResumeCard({ project, session, onStart, onCheckpoint, onStop, onTimer }: Props) {
  const active = session?.projectId === project.id;
  return <div className="hero">
    <div>
      <div className="resume-label"><span className="cap2">{active ? 'Resumed' : 'Continue working'}</span>
        <span className="chip" style={{ backgroundColor: project.color }}>{project.name}</span></div>
      <h2 className="ser resume-title">{project.task}</h2>
      <div className="th">
        <div className="tr"><i className="previous-dot" /><div><span className="sm">Last progress</span><span>{project.last}</span></div></div>
        <div className="tr"><i className="next-dot" /><div><span className="sm next-label">Next action</span>
          <strong className="next-text">{project.next}</strong></div></div>
      </div>
    </div>
    <div className="resume-actions">
      <div className="sbox"><span className="sm">{active ? 'Context restored' : 'Reopens with'}</span>
        {active && project.resources.length ? project.resources.map(resource => <div key={resource}>✓ {resource}</div>)
          : project.resources.join(' · ') || 'Nothing saved yet'}
        {active && session?.timerAt !== undefined && <SessionClock key={session.timerAt} started={session.timerAt} />}
      </div>
      {active ? <>
        <div className="resume-buttons"><button type="button" className="ghost dk" onClick={onCheckpoint}>Checkpoint</button>
          <button type="button" className="pri" onClick={onStop}>Save progress</button></div>
        <button type="button" className="lnk resume-timer" onClick={onTimer}>{session?.timerAt === undefined ? 'Start timer (optional)' : 'Stop timer'}</button>
      </> : <button className="pri resume-button" type="button" onClick={onStart}>Resume Work <ArrowRight className="ic" /></button>}
    </div>
  </div>;
}
