import { useLayoutEffect, useState } from 'react';
import { Dock } from './shell/Dock';
import { TitleBar } from './shell/TitleBar';
import { NavigationDialog } from './shell/NavigationDialog';
import { HomeView } from './home/HomeView';
import { PageHeading } from './ui/PageHeading';
import type { FormValues } from './ui/FormDialog';
import { pages, type Page, type Space } from './shell/navigation';
import { ProjectsView } from './projects/ProjectsView';
import { ProjectDialog, type ProjectForm } from './projects/ProjectDialog';
import { ResumeCard } from './projects/ResumeCard';
import { changeProject, chooseProject, newProject, type Project } from './projects/model';
import { AgendaDialog } from './agenda/AgendaDialog';
import { DayView, type DayTab } from './agenda/DayView';
import { useAgendaFlow } from './agenda/useAgendaFlow';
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
  const [dayTab, setDayTab] = useState<DayTab>('plan');
  const projectName = (id: string) => projects.state.projects.find(project => project.id === id)?.name ?? 'No project';
  const { state } = projects;
  const visible = state.projects.filter(project => project.space === space);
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
      if (!form && !agenda.form && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [form, agenda.form]);

  function renderResume(project: Project) {
    return <ResumeCard project={project} session={state.session} onStart={() => projects.start(project)}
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
    <TitleBar space={space} onSpaceChange={next => { setSpace(next); setProjectId(undefined); }} onSearch={() => setSearchOpen(true)} />
    {(projects.error || agenda.error) && <div className="workspace-error" role="alert">{projects.error || agenda.error}</div>}
    <main id="view" key={page}>
      {page === 'home' ? <HomeView space={space} onNavigate={navigate} projects={visible}
        resume={selected ? renderResume(selected) : undefined} onOpen={openProject} onNew={() => setForm({ kind: 'new' })}
        focus={agenda.focus} deadlines={agenda.deadlines} today={agenda.today} taskActions={agenda.actions}
        onAgendaForm={agenda.setForm} projectName={projectName} onLog={() => { navigate('day'); setDayTab('log'); }} />
        : page === 'day' ? <DayView key={space} today={agenda.today} tasks={agenda.tasks} focus={agenda.focus} completions={agenda.completions}
          tab={dayTab} onTab={setDayTab} onForm={agenda.setForm} actions={agenda.actions} projectName={projectName} />
        : page === 'projects' ? <ProjectsView projects={visible} active={active} history={state.history}
          resume={renderResume} tasks={agenda.tasks} today={agenda.today} taskActions={agenda.actions}
          onAddTask={id => agenda.setForm({ kind: 'addTask', projectId: id })} onOpen={openProject} onBack={() => setProjectId(undefined)} onForm={setForm}
          onRemoveResource={(project, resource) => projects.update(previous => changeProject(previous, project.id,
            { resources: project.resources.filter(item => item !== resource) }))} />
        : <section className="pg col"><PageHeading title={pages[page].label} />
          <div className="empty">{pages[page].summary}</div></section>}
    </main>
    <div className="fade" aria-hidden="true" />
    <Dock page={page} onNavigate={navigate} inboxCount={space === 'work' ? 2 : 1} />
    {searchOpen && <NavigationDialog onClose={() => setSearchOpen(false)} onNavigate={navigate} />}
    {agenda.form && <AgendaDialog form={agenda.form} projects={visible} today={agenda.today} onCancel={() => agenda.setForm(null)} onSubmit={agenda.submit} />}
    {form && <ProjectDialog form={form} onCancel={() => setForm(null)} onSubmit={submit} />}
  </div>;
}
