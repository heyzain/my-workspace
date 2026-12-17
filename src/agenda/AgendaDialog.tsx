import type { Project } from '../projects/model';
import { FormDialog, type FormValues } from '../ui/FormDialog';
import { placementOf, type Deadline, type Placement, type Task } from './model';

export type AgendaForm = { kind: 'addTask'; projectId?: string; placement?: Placement }
  | { kind: 'addDeadline' }
  | { kind: 'editTask' | 'deleteTask'; task: Task }
  | { kind: 'editDeadline' | 'deleteDeadline'; deadline: Deadline };

const placements = [['today', 'Today'], ['tomorrow', 'Tomorrow'], ['backlog', 'Backlog']] as const;
const statuses = [['planned', 'Planned'], ['progress', 'In Progress'], ['done', 'Done']] as const;

export function AgendaDialog({ form, projects, today, onCancel, onSubmit }: {
  form: AgendaForm; projects: readonly Project[]; today: string;
  onCancel: () => void; onSubmit: (values: FormValues) => boolean;
}) {
  if (form.kind === 'addTask' || form.kind === 'editTask') {
    const task = form.kind === 'editTask' ? form.task : undefined;
    const projectId = task?.projectId ?? (form.kind === 'addTask' ? form.projectId : '') ?? '';
    return <FormDialog title={task ? 'Edit task' : 'New task'} submitLabel={task ? 'Save task' : 'Add task'}
      fields={[
        { name: 'title', label: 'Task', required: true, value: task?.title },
        { name: 'projectId', label: 'Project', value: projectId, options: [['', 'No project'], ...projects.map(p => [p.id, p.name] as const)] },
        { name: 'status', label: 'Status', value: task?.status ?? 'planned', options: statuses },
        { name: 'placement', label: 'When', value: task ? placementOf(task, today) : form.kind === 'addTask' ? form.placement ?? 'today' : 'today', options: placements },
      ]} onCancel={onCancel} onSubmit={onSubmit} />;
  }
  if (form.kind === 'addDeadline' || form.kind === 'editDeadline') {
    const deadline = form.kind === 'editDeadline' ? form.deadline : undefined;
    return <FormDialog title={deadline ? 'Edit deadline' : 'Add deadline'} submitLabel={deadline ? 'Save deadline' : 'Add deadline'}
      fields={[{ name: 'title', label: 'What is due?', required: true, value: deadline?.title },
        { name: 'day', label: 'Date', type: 'date', required: true, value: deadline?.day }]} onCancel={onCancel} onSubmit={onSubmit} />;
  }
  const item = form.kind === 'deleteTask' ? form.task : form.kind === 'deleteDeadline' ? form.deadline : undefined;
  const kind = form.kind === 'deleteTask' ? 'task' : 'deadline';
  return <FormDialog title={'Delete ' + kind + '?'} submitLabel={'Delete ' + kind} onCancel={onCancel} onSubmit={onSubmit}>
    <p className="mut">Remove {item?.title}?</p>
  </FormDialog>;
}
