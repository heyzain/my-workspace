import type { Project } from '../projects/model';
import { FormDialog, type FormValues } from '../ui/FormDialog';
import { kinds } from './model';
import type { QuickForm } from './useQuickAccess';

export function QuickDialog({ form, projects, onCancel, onSubmit }: {
  form: QuickForm; projects: readonly Project[]; onCancel: () => void; onSubmit: (values: FormValues) => boolean;
}) {
  const options = [['', 'No project'] as const, ...projects.map(project => [project.id, project.name] as const)];
  if (form.kind === 'addStack') return <FormDialog title="New stack" submitLabel="Create stack" fields={[
    { name: 'name', label: 'Stack name', required: true }, { name: 'projectId', label: 'Project', options },
  ]} onCancel={onCancel} onSubmit={onSubmit} />;

  if (form.kind === 'addShortcut' || form.kind === 'editShortcut') {
    const item = form.kind === 'editShortcut' ? form.shortcut : undefined;
    return <FormDialog title={item ? 'Edit shortcut' : 'Add shortcut'} submitLabel={item ? 'Save shortcut' : 'Add shortcut'} fields={[
      { name: 'name', label: 'Name', required: true, value: item?.name },
      ...(!item?.nativeAppId ? [
        { name: 'kind', label: 'Type', options: kinds, value: item?.kind ?? 'app' },
        { name: 'target', label: 'Path, URL or command', required: true, value: item?.target },
      ] : []),
      { name: 'projectId', label: 'Project', options, value: item?.projectId },
      { name: 'pin', label: 'Pin to dock', options: [['yes', 'Yes'], ['no', 'No']], value: !item || item.pinned ? 'yes' : 'no' },
    ]} onCancel={onCancel} onSubmit={onSubmit} />;
  }

  const item = form.kind === 'deleteStack' ? form.stack : form.kind === 'deleteShortcut' ? form.shortcut : undefined;
  const kind = form.kind === 'deleteStack' ? 'stack' : 'shortcut';
  return <FormDialog title={'Delete ' + kind + '?'} submitLabel={'Delete ' + kind} onCancel={onCancel} onSubmit={onSubmit}>
    <p className="mut">Remove {item?.name}?</p>
  </FormDialog>;
}
