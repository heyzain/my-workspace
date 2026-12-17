import { useLayoutEffect, useState } from 'react';
import { Dock } from './shell/Dock';
import { TitleBar } from './shell/TitleBar';
import { NavigationDialog } from './shell/NavigationDialog';
import { HomeView } from './home/HomeView';
import { PageHeading } from './ui/PageHeading';
import { FormDialog, type FormValues } from './ui/FormDialog';
import { InboxView } from './capture/InboxView';
import { NotesView } from './capture/NotesView';
import { useCapture } from './capture/useCapture';
import { types as captureTypes, type Capture, type Note } from './capture/model';
import { pages, type Page, type Space } from './shell/navigation';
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
import { useQuickAccess } from './quick/useQuickAccess';
import type { Shortcut } from './quick/model';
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
      if (form || agenda.form || captureOpen || deleteNote || searchOpen || quick.form) return;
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
  }, [form, agenda.form, captureOpen, deleteNote, searchOpen, quick.form]);

  useLayoutEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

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

  return <div id="app">
    <TitleBar space={space} onSpaceChange={next => { setSpace(next); setProjectId(undefined); }} onSearch={() => setSearchOpen(true)} onCapture={() => setCaptureOpen(true)} />
    {(projects.error || agenda.error || capture.error || workLog.error || quick.error) && <div className="workspace-error" role="alert">{projects.error || agenda.error || capture.error || workLog.error || quick.error}</div>}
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
          onForm={quick.setForm} onPin={quick.pin} onToggle={quick.toggle} onPreview={preview} />
        : <section className="pg col"><PageHeading title={pages[page].label} />
          <div className="empty">{pages[page].summary}</div></section>}
    </main>
    <div className="fade" aria-hidden="true" />
    <Dock page={page} onNavigate={navigate} inboxCount={capture.inbox.length} shortcuts={quick.state.shortcuts}
      onPreview={preview} onAdd={() => quick.setForm({ kind: 'addShortcut' })} />
    {notice && <div id="toast" role="status">{notice}</div>}
    {captureOpen && <FormDialog title="Quick Capture" submitLabel="Capture"
      fields={[{ name: 'text', label: 'What\u2019s on your mind?', type: 'multiline', required: true },
        { name: 'kind', label: 'Type', options: captureTypes, value: 'idea' }]}
      onCancel={() => setCaptureOpen(false)} onSubmit={saveCapture} />}
    {deleteNote && <FormDialog title="Delete note?" submitLabel="Delete note"
      onCancel={() => setDeleteNote(undefined)} onSubmit={() => capture.removeNote(deleteNote)}>
      <p className="mut">Remove {deleteNote.title || 'this untitled note'}?</p>
    </FormDialog>}
    {searchOpen && <NavigationDialog onClose={() => setSearchOpen(false)} onNavigate={navigate} />}
    {quick.form && <QuickDialog form={quick.form} projects={state.projects} onCancel={() => quick.setForm(null)} onSubmit={quick.submit} />}
    {agenda.form && <AgendaDialog form={agenda.form} projects={visible} today={agenda.today} onCancel={() => agenda.setForm(null)} onSubmit={agenda.submit} />}
    {form && <ProjectDialog form={form} onCancel={() => setForm(null)} onSubmit={submit} />}
  </div>;
}
