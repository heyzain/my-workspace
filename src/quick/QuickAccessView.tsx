import { AppWindow, Check, Layers, Pencil, Plus, Star, X } from 'lucide-react';
import { InstalledAppIcon } from './InstalledAppIcon';
import { PageHeading } from '../ui/PageHeading';
import type { Project } from '../projects/model';
import { kinds, type Shortcut, type Stack } from './model';
import { cardColor, shortcutIcon } from './visuals';
import type { QuickForm } from './useQuickAccess';

interface Props {
  shortcuts: readonly Shortcut[]; stacks: readonly Stack[]; projects: readonly Project[];
  onForm: (form: QuickForm) => void; onPin: (item: Shortcut) => void;
  onInstalled: () => void; onLaunch: (item: Shortcut) => void;
  onToggle: (stack: Stack, id: string) => void; onPreview: (items: readonly Shortcut[]) => void;
}

export function QuickAccessView({ shortcuts, stacks, projects, onForm, onPin, onToggle, onPreview, onInstalled, onLaunch }: Props) {
  const projectName = (id: string) => projects.find(project => project.id === id)?.name;
  return <div className="pg col">
    <PageHeading title="Quick Access" subtitle="Add anything: apps, websites, folders, repos, localhost, commands. Pin favourites to the dock."
      actions={<><button type="button" className="ghost" onClick={onInstalled}><AppWindow className="ic" />Add installed app</button>
        <button type="button" className="pri" onClick={() => onForm({ kind: 'addShortcut' })}><Plus className="ic" />Add shortcut</button></>} />
    <div className="grid qg">
      {shortcuts.map((item, index) => {
        const Icon = shortcutIcon(item);
        const project = projectName(item.projectId);
        return <div key={item.id} className="card2 sc">
          <span className="tile quick-icon" style={{ backgroundColor: cardColor(index) }}>
            <InstalledAppIcon id={item.nativeAppId} fallback={<Icon className="ic" />} />
          </span>
          <button type="button" className="sct" onClick={() => onLaunch(item)}>
            <b>{item.name}</b><small>{item.nativeAppId ? 'Installed Windows app' : kinds.find(([kind]) => kind === item.kind)?.[1] + ' \u00b7 ' + item.target}</small>
            {project && <span className="ap">@{project}</span>}
          </button>
          <div className="acts">
            <button type="button" className="xb" aria-label={'Edit ' + item.name} onClick={() => onForm({ kind: 'editShortcut', shortcut: item })}>
              <Pencil className="ic" />
            </button>
            <button type="button" className={'xb' + (item.pinned ? ' pinned' : '')} aria-pressed={item.pinned}
              aria-label={(item.pinned ? 'Unpin ' : 'Pin ') + item.name} onClick={() => onPin(item)}><Star className="ic" fill={item.pinned ? 'currentColor' : 'none'} /></button>
            <button type="button" className="xb" aria-label={'Remove ' + item.name} onClick={() => onForm({ kind: 'deleteShortcut', shortcut: item })}>
              <X className="ic" />
            </button>
          </div>
        </div>;
      })}
      <button type="button" className="card2 new sc" onClick={() => onForm({ kind: 'addShortcut' })}><Plus className="ic" />Add shortcut</button>
    </div>
    <section className="stackzone" aria-label="Stacks">
      <div className="ph"><h3 className="ser h3"><Layers className="ic" />Stacks</h3><span className="mut">Group shortcuts for a project</span>
        <div className="r"><button type="button" className="lnk" onClick={() => onForm({ kind: 'addStack' })}><Plus className="ic" />New stack</button></div>
      </div>
      {stacks.length ? stacks.map(stack => {
        const members = stack.members.flatMap(id => shortcuts.find(item => item.id === id) ?? []);
        const other = shortcuts.filter(item => !stack.members.includes(item.id));
        const project = projectName(stack.projectId);
        return <section key={stack.id} className="stkc" aria-label={stack.name}>
          <div className="stkh">
            <span className="tile quick-icon stack-icon"><Layers className="ic" /></span>
            <div className="tt"><b>{stack.name}</b><small>{project ? '@' + project + ' \u00b7 ' : ''}{members.length} shortcuts</small></div>
            <button type="button" className="pri stack-launch" onClick={() => onPreview(members)}>Launch all</button>
            <button type="button" className="xb" aria-label={'Delete stack ' + stack.name}
              onClick={() => onForm({ kind: 'deleteStack', stack })}><X className="ic" /></button>
          </div>
          <div className="stk">{members.length ? members.map(item => <button type="button" key={item.id} className="ch on"
            aria-label={'Remove ' + item.name} onClick={() => onToggle(stack, item.id)}><Check className="ic" />{item.name}</button>)
            : <span className="mut">Empty. Add shortcuts below.</span>}</div>
          {other.length > 0 && <div className="stk addm"><span className="sm">Add</span>
            {other.map(item => <button type="button" className="ch" key={item.id} aria-label={'Add ' + item.name}
              onClick={() => onToggle(stack, item.id)}>+ {item.name}</button>)}
          </div>}
        </section>;
      }) : <p className="mut">No stacks yet. Create one for a project.</p>}
    </section>
  </div>;
}
