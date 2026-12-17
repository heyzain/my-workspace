import { useLayoutEffect, useState } from 'react';
import { Dock } from './shell/Dock';
import { TitleBar } from './shell/TitleBar';
import { NavigationDialog, type SearchResult } from './shell/NavigationDialog';
import { HomeView } from './home/HomeView';
import { FormDialog, type FormValues } from './ui/FormDialog';
import { InboxView } from './capture/InboxView';
import { NotesView } from './capture/NotesView';
import { useCapture } from './capture/useCapture';
import { types as captureTypes, type Capture, type Note } from './capture/model';
import { pageOrder, pages, type Page, type Space } from './shell/navigation';
import { ProjectsView } from './projects/ProjectsView';
import { ProjectDialog, type ProjectForm } from './projects/ProjectDialog';
import { ResumeCard } from './projects/ResumeCard';
import { changeProject, chooseProject, newProject, type Project } from './projects/model';
import { AgendaDialog } from './agenda/AgendaDialog';
import { DayView, type DayTab } from './agenda/DayView';
import { useAgendaFlow } from './agenda/useAgendaFlow';
import { useWorkLog } from './worklog/useWorkLog';
import { QuickAccessView } from './quick/QuickAccessView';
import { QuickDialog } from './quick/QuickDialog';
import { InstalledAppPicker } from './quick/InstalledAppPicker';
import { launchInstalledApp } from './quick/installedApps';
import { maxDockPins, useQuickAccess } from './quick/useQuickAccess';
import type { Shortcut } from './quick/model';
import { SettingsView } from './settings/SettingsView';
import { useAppearance } from './settings/appearance';
import { replaceWorkspace, undoExpiry, undoWorkspace, type DataAction } from './settings/workspaceData';
import { useProjects } from './projects/useProjects';
import '@fontsource/hanken-grotesk/latin-400.css';
import '@fontsource/hanken-grotesk/latin-500.css';
import '@fontsource/hanken-grotesk/latin-600.css';
import '@fontsource/hanken-grotesk/latin-700.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './App.css';

export default function App() {
  const [space, setSpace] = useState<Space>('work');
  const [page, setPage] = useState<Page>('home');
  const [searchOpen, setSearchOpen] = useState(false);
  const [projectId, setProjectId] = useState<string>();
  const [form, setForm] = useState<ProjectForm | null>(null);
  const projects = useProjects();
  const agenda = useAgendaFlow(space);
  const capture = useCapture(space);
  const quick = useQuickAccess();
  const [installedOpen, setInstalledOpen] = useState(false);
  const appearance = useAppearance();
  const [dataAction, setDataAction] = useState<DataAction>();
  const [undoUntil, setUndoUntil] = useState(undoExpiry);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [deleteNote, setDeleteNote] = useState<Note>();
  const [notice, setNotice] = useState('');
  const [dayTab, setDayTab] = useState<DayTab>('plan');
  const projectName = (id: string) => projects.state.projects.find(project => project.id === id)?.name ?? 'No project';
  const { state } = projects;
  const visible = state.projects.filter(project => project.space === space);
  const workLog = useWorkLog(space, agenda.today, visible);
  const selected = chooseProject(state, space, visible);
  const active = visible.find(project => project.id === projectId);

  function navigate(next: Page) {
    setProjectId(undefined);
    setPage(next);
    if (next === 'day') setDayTab('plan');
  }

  function openProject(id: string) {
    setPage('projects');
    setProjectId(id);
  }

  useLayoutEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (form || agenda.form || captureOpen || deleteNote || searchOpen || quick.form || dataAction || installedOpen) return;
      if (event.altKey && event.code === 'KeyN') {
        event.preventDefault();
        setCaptureOpen(true);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [form, agenda.form, captureOpen, deleteNote, searchOpen, quick.form, dataAction, installedOpen]);

  useLayoutEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useLayoutEffect(() => {
    if (!undoUntil) return;
    const timer = window.setTimeout(() => setUndoUntil(0), Math.max(0, undoUntil - Date.now()));
    return () => window.clearTimeout(timer);
  }, [undoUntil]);

  function applyDataAction() {
    if (!dataAction || !replaceWorkspace(dataAction)) {
      setNotice('Workspace data could not be changed.');
      return false;
    }
    window.location.reload();
    return true;
  }

  function undoDataAction() {
    if (undoWorkspace()) window.location.reload();
    else { setUndoUntil(0); setNotice('Unable to undo without replacing newer data.'); }
  }

  function makeTask(item: Capture) {
    const id = 'capture-' + item.id;
    const saved = agenda.update(previous => previous.tasks.some(task => task.id === id) ? previous : ({ ...previous,
      tasks: [...previous.tasks, { id, space: item.space, title: item.text, projectId: '', status: 'planned',
        plannedFor: agenda.today, completedOn: null }] }));
    if (saved && capture.dismiss(item)) setNotice('Added to My Day');
  }

  function openNote(id: string) { capture.select(id); navigate('notes'); }
  function addNote(projectId?: string) { if (capture.addNote(projectId)) navigate('notes'); }
  function saveCapture(values: FormValues) {
    const saved = capture.capture(values.text, values.kind);
    if (saved) setNotice('Captured to Inbox');
    return saved;
  }

  function preview(items: readonly Shortcut[]) {
    setNotice(items.length ? 'Preview only: ' + items.map(item => item.name).join(', ') : 'This stack is empty.');
  }

  async function launchShortcut(item: Shortcut) {
    if (item.kind !== 'app' || !item.nativeAppId) {
      preview([item]);
      return;
    }
    try {
      await launchInstalledApp(item.nativeAppId);
      setNotice('Launch requested: ' + item.name);
    } catch (reason) {
      setNotice(typeof reason === 'string' ? reason : 'Windows could not launch ' + item.name + '.');
    }
  }

  function renderResume(project: Project) {
    const stack = quick.state.stacks.find(item => item.projectId === project.id);
    const shortcuts = stack ? stack.members.flatMap(id => quick.state.shortcuts.find(item => item.id === id)?.name ?? [])
      : quick.state.shortcuts.filter(item => item.projectId === project.id).map(item => item.name);
    const resources = [...new Set([...shortcuts, ...project.resources])];
    return <ResumeCard project={{ ...project, resources }} session={state.session} onStart={() => projects.start(project)}
      onCheckpoint={() => setForm({ kind: 'checkpoint', project })} onStop={() => setForm({ kind: 'stop', project })}
      onTimer={projects.toggleTimer} />;
  }

  function submit(values: FormValues) {
    if (!form) return false;
    if (form.kind === 'new') {
      const project = newProject(state, space, values.name, values.detail);
      const saved = projects.update(previous => ({ ...previous, projects: [...previous.projects, project] }));
      if (saved) openProject(project.id);
      return saved;
    }
    const { kind, project } = form;
    if (kind === 'checkpoint') return projects.checkpoint(project, values.last);
    if (kind === 'stop') return projects.stop(project, values.last, values.next);
    if (kind === 'delete') {
      const saved = projects.update(previous => ({ ...previous, projects: previous.projects.filter(p => p.id !== project.id),
        session: previous.session?.projectId === project.id ? null : previous.session,
        history: previous.history.filter(entry => entry.projectId !== project.id) }));
      if (saved) setProjectId(undefined);
      return saved;
    }
    if (kind === 'resource') {
      if (project.resources.includes(values.resource)) return true;
      return projects.update(previous => changeProject(previous, project.id, { resources: [...project.resources, values.resource] }));
    }
    return projects.update(previous => changeProject(previous, project.id, values));
  }

  const results: SearchResult[] = [
    ...pageOrder.map(id => ({ id: 'nav-' + id, label: 'Go to ' + pages[id].label, category: 'Navigate', run: () => navigate(id) })),
    { id: 'capture', label: 'Quick Capture', category: 'Action', run: () => setCaptureOpen(true) },
    { id: 'new-project', label: 'New project', category: 'Action', run: () => setForm({ kind: 'new' }) },
    { id: 'new-task', label: 'New task', category: 'Action', run: () => agenda.setForm({ kind: 'addTask' }) },
    { id: 'new-shortcut', label: 'Add shortcut', category: 'Action', run: () => quick.setForm({ kind: 'addShortcut' }) },
    { id: 'add-installed-app', label: 'Add installed app', category: 'Action', run: () => setInstalledOpen(true) },
    { id: 'clear', label: 'Clear all data', category: 'Action', run: () => setDataAction('clear') },
    { id: 'reset', label: 'Reset demo data', category: 'Action', run: () => setDataAction('reset') },
    ...state.projects.map(item => ({ id: 'project-' + item.id, label: item.name, category: 'Project',
      run: () => { setSpace(item.space); openProject(item.id); } })),
    ...agenda.state.tasks.map(item => ({ id: 'task-' + item.id, label: item.title, category: 'Task',
      run: () => { setSpace(item.space); navigate('day'); } })),
    ...capture.allNotes.map(item => ({ id: 'note-' + item.id, label: item.title || 'Untitled note', category: 'Note',
      run: () => { setSpace(item.space); openNote(item.id); } })),
  ];

  return <div id="app">
    <TitleBar space={space} onSpaceChange={next => { setSpace(next); setProjectId(undefined); }} onSearch={() => setSearchOpen(true)} onCapture={() => setCaptureOpen(true)} />
    {(projects.error || agenda.error || capture.error || workLog.error || quick.error || appearance.error) && <div className="workspace-error" role="alert">{projects.error || agenda.error || capture.error || workLog.error || quick.error || appearance.error}</div>}
    <main id="view" key={page}>
      {page === 'home' ? <HomeView space={space} onNavigate={navigate} projects={visible}
        resume={selected ? renderResume(selected) : undefined} onOpen={openProject} onNew={() => setForm({ kind: 'new' })}
        focus={agenda.focus} deadlines={agenda.deadlines} today={agenda.today} taskActions={agenda.actions}
        onAgendaForm={agenda.setForm} projectName={projectName} onLog={() => { navigate('day'); setDayTab('log'); }} />
        : page === 'day' ? <DayView key={space} today={agenda.today} tasks={agenda.tasks} focus={agenda.focus} completions={agenda.completions}
          tab={dayTab} onTab={setDayTab} onForm={agenda.setForm} actions={agenda.actions} projectName={projectName}
          deadlines={agenda.deadlines} projects={visible} projectActivity={state.history} workLog={workLog}
          onProject={openProject} onPlacement={agenda.place}
          onNextAction={(id, value) => projects.update(previous => changeProject(previous, id, { next: value }))} />
        : page === 'projects' ? <ProjectsView projects={visible} active={active} history={state.history}
          resume={renderResume} tasks={agenda.tasks} today={agenda.today} taskActions={agenda.actions}
          onAddTask={id => agenda.setForm({ kind: 'addTask', projectId: id })} notes={capture.notes} onAddNote={addNote} onNote={openNote} onOpen={openProject} onBack={() => setProjectId(undefined)} onForm={setForm}
          onRemoveResource={(project, resource) => projects.update(previous => changeProject(previous, project.id,
            { resources: project.resources.filter(item => item !== resource) }))} />
        : page === 'inbox' ? <InboxView items={capture.inbox} onCapture={() => setCaptureOpen(true)} onTask={makeTask}
          onNote={item => { if (capture.toNote(item)) { setNotice('Saved as a note'); navigate('notes'); } }}
          onDismiss={item => { if (capture.dismiss(item)) setNotice('Inbox item dismissed'); }} />
        : page === 'notes' ? <NotesView notes={capture.notes} selected={capture.selected} projects={visible}
          onNew={() => addNote()} onSelect={capture.select} onEdit={capture.edit} onDelete={setDeleteNote} />
        : page === 'quick' ? <QuickAccessView shortcuts={quick.state.shortcuts} stacks={quick.state.stacks} projects={state.projects}
          onForm={quick.setForm} onPin={quick.pin} onToggle={quick.toggle} onPreview={preview}
          onLaunch={launchShortcut} onInstalled={() => setInstalledOpen(true)} />
        : <SettingsView appearance={appearance} onData={setDataAction} counts={[
          ['projects', state.projects.length], ['tasks', agenda.state.tasks.length], ['notes', capture.allNotes.length],
          ['log entries', workLog.allEntries.length + agenda.state.completions.length + state.history.length],
          ['shortcuts', quick.state.shortcuts.length],
        ]} />}
    </main>
    <div className="fade" aria-hidden="true" />
    <Dock page={page} onNavigate={navigate} inboxCount={capture.inbox.length} shortcuts={quick.state.shortcuts}
      onLaunch={launchShortcut} onAdd={() => quick.setForm({ kind: 'addShortcut' })} />
    {notice ? <div id="toast" role="status">{notice}</div> : undoUntil > 0 &&
      <div id="toast" role="status">Workspace data updated. <button className="lnk undo-data" type="button" onClick={undoDataAction}>Undo</button></div>}
    {captureOpen && <FormDialog title="Quick Capture" submitLabel="Capture"
      fields={[{ name: 'text', label: 'What\u2019s on your mind?', type: 'multiline', required: true },
        { name: 'kind', label: 'Type', options: captureTypes, value: 'idea' }]}
      onCancel={() => setCaptureOpen(false)} onSubmit={saveCapture} />}
    {deleteNote && <FormDialog title="Delete note?" submitLabel="Delete note"
      onCancel={() => setDeleteNote(undefined)} onSubmit={() => capture.removeNote(deleteNote)}>
      <p className="mut">Remove {deleteNote.title || 'this untitled note'}?</p>
    </FormDialog>}
    {searchOpen && <NavigationDialog onClose={() => setSearchOpen(false)} results={results} />}
    {dataAction && <FormDialog title={dataAction === 'clear' ? 'Clear all data?' : 'Reset demo data?'}
      submitLabel={dataAction === 'clear' ? 'Clear all data' : 'Reset demo'}
      onCancel={() => setDataAction(undefined)} onSubmit={applyDataAction}>
      <p className="mut">{dataAction === 'clear' ? 'Remove projects, tasks, notes, logs and shortcuts from this workspace.'
        : 'Replace the current workspace with the original demo content.'} Your appearance settings stay the same.</p>
    </FormDialog>}
    {installedOpen && <InstalledAppPicker existing={new Set(quick.state.shortcuts.flatMap(item => item.nativeAppId ?? []))}
      canPin={quick.state.shortcuts.filter(item => item.pinned).length < maxDockPins}
      onAdd={quick.addInstalled} onClose={() => setInstalledOpen(false)} />}
    {quick.form && <QuickDialog form={quick.form} projects={state.projects} onCancel={() => quick.setForm(null)} onSubmit={quick.submit} />}
    {agenda.form && <AgendaDialog form={agenda.form} projects={visible} today={agenda.today} onCancel={() => agenda.setForm(null)} onSubmit={agenda.submit} />}
    {form && <ProjectDialog form={form} onCancel={() => setForm(null)} onSubmit={submit} />}
  </div>;
}
