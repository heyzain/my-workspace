import { FormDialog, type Field, type FormValues } from '../ui/FormDialog';
import type { Project } from './model';

type ExistingForm = 'edit' | 'delete' | 'context' | 'resource' | 'checkpoint' | 'stop';
export type ProjectForm = { kind: 'new' } | { kind: ExistingForm; project: Project };

export function ProjectDialog({ form, onCancel, onSubmit }: {
  form: ProjectForm; onCancel: () => void; onSubmit: (values: FormValues) => boolean;
}) {
  if (form.kind === 'new') return <FormDialog title="New project" submitLabel="Create project"
    fields={[{ name: 'name', label: 'Name', required: true }, { name: 'detail', label: 'Description' }]}
    onCancel={onCancel} onSubmit={onSubmit} />;
  const { project, kind } = form;
  const fields: Record<ExistingForm, readonly Field[]> = {
    edit: [{ name: 'name', label: 'Name', value: project.name, required: true },
      { name: 'detail', label: 'Description', value: project.detail },
      { name: 'task', label: 'Current task', value: project.task, required: true }],
    delete: [],
    context: [{ name: 'task', label: 'Current task', value: project.task, required: true },
      { name: 'last', label: 'Last progress', value: project.last },
      { name: 'next', label: 'Next action', value: project.next, required: true }],
    resource: [{ name: 'resource', label: 'App, website, folder or repo', required: true }],
    checkpoint: [{ name: 'last', label: 'What did you just finish?', required: true }],
    stop: [{ name: 'last', label: 'What did you complete?', value: project.last },
      { name: 'next', label: 'What should you do next?', value: project.next, required: true }],
  };
  const copy: Record<ExistingForm, readonly [string, string]> = {
    edit: ['Edit project', 'Save'], delete: ['Delete project?', 'Delete project'], context: ['Edit saved context', 'Save'],
    resource: ['Add resource', 'Add'], checkpoint: ['Checkpoint', 'Save checkpoint'], stop: ['Save progress', 'Save progress'],
  };
  return <FormDialog title={copy[kind][0]} submitLabel={copy[kind][1]} fields={fields[kind]} onCancel={onCancel} onSubmit={onSubmit}>
    {kind === 'delete' && <p className="mut">Remove {project.name} and its saved project progress?</p>}
  </FormDialog>;
}
