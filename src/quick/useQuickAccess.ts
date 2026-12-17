import { workspaceKeys } from '../storage/keys';
import { useState } from 'react';
import { useLocalRecord } from '../storage/useLocalRecord';
import type { InstalledApp } from './installedApps';
import type { FormValues } from '../ui/FormDialog';
import { decodeQuick, kinds, seedQuick, type Shortcut, type Stack } from './model';

export type QuickForm = { kind: 'addShortcut' | 'addStack' } | { kind: 'editShortcut' | 'deleteShortcut'; shortcut: Shortcut }
  | { kind: 'deleteStack'; stack: Stack };

export const maxDockPins = 7;

export function useQuickAccess() {
  const data = useLocalRecord({ key: workspaceKeys.quick, seed: seedQuick, decode: decodeQuick,
    errorMessage: 'Your shortcuts could not be saved. Existing data has not been overwritten.' });
  const [form, setForm] = useState<QuickForm | null>(null);

  function addInstalled(app: InstalledApp, pinToDock: boolean) {
    return data.update(previous => {
      if (previous.shortcuts.some(item => item.nativeAppId === app.id)) return previous;
      const pinned = pinToDock && previous.shortcuts.filter(item => item.pinned).length < maxDockPins;
      const item: Shortcut = { id: crypto.randomUUID(), name: app.name, kind: 'app',
        nativeAppId: app.id, target: '', pinned, projectId: '' };
      return { ...previous, shortcuts: [...previous.shortcuts, item] };
    });
  }

  function pin(shortcut: Shortcut) {
    data.update(previous => ({ ...previous, shortcuts: previous.shortcuts.map(item =>
      item.id === shortcut.id ? { ...item, pinned: !item.pinned } : item) }));
  }

  function toggle(stack: Stack, id: string) {
    data.update(previous => ({ ...previous, stacks: previous.stacks.map(item => item.id === stack.id
      ? { ...item, members: item.members.includes(id) ? item.members.filter(member => member !== id) : [...item.members, id] }
      : item) }));
  }

  function submit(values: FormValues) {
    if (!form) return false;
    switch (form.kind) {
      case 'addShortcut':
      case 'editShortcut': {
        const original = form.kind === 'editShortcut' ? form.shortcut : undefined;
        const installed = original?.nativeAppId;
        const kind = installed ? 'app' : kinds.find(([value]) => value === values.kind)?.[0] ?? 'app';
        const shortcut = { id: original?.id ?? crypto.randomUUID(), name: values.name,
          kind, target: installed ? '' : values.target, pinned: values.pin === 'yes', projectId: values.projectId,
          nativeAppId: installed };
        return data.update(previous => ({ ...previous, shortcuts: original
          ? previous.shortcuts.map(item => item.id === original.id ? shortcut : item) : [...previous.shortcuts, shortcut] }));
      }
      case 'deleteShortcut':
        return data.update(previous => ({ shortcuts: previous.shortcuts.filter(item => item.id !== form.shortcut.id),
          stacks: previous.stacks.map(stack => ({ ...stack, members: stack.members.filter(id => id !== form.shortcut.id) })) }));
      case 'addStack':
        return data.update(previous => ({ ...previous, stacks: [...previous.stacks,
          { id: crypto.randomUUID(), name: values.name, projectId: values.projectId, members: [] }] }));
      case 'deleteStack':
        return data.update(previous => ({ ...previous, stacks: previous.stacks.filter(item => item.id !== form.stack.id) }));
    }
  }
  return { ...data, form, setForm, submit, pin, toggle, addInstalled };
}
