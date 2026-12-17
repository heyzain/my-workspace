export const kinds = [['app', 'Desktop app'], ['site', 'Website'], ['folder', 'Folder'], ['repo', 'Repository'],
  ['local', 'Localhost'], ['cmd', 'Command']] as const;
export type ShortcutKind = typeof kinds[number][0];

export interface Shortcut { id: string; name: string; kind: ShortcutKind; target: string; pinned: boolean; projectId: string; nativeAppId?: string }
export interface Stack { id: string; name: string; projectId: string; members: readonly string[] }
export interface QuickState { shortcuts: readonly Shortcut[]; stacks: readonly Stack[] }

export function seedQuick(): QuickState {
  return { shortcuts: [
    { id: 'a1', name: 'VS Code', kind: 'app', target: 'code .', pinned: true, projectId: 'work-0' },
    { id: 'a2', name: 'GitHub', kind: 'site', target: 'github.com', pinned: true, projectId: '' },
    { id: 'a3', name: 'Figma', kind: 'site', target: 'figma.com', pinned: true, projectId: 'work-1' },
    { id: 'a4', name: 'Notion', kind: 'site', target: 'notion.so', pinned: true, projectId: '' },
    { id: 'a5', name: 'File Explorer', kind: 'folder', target: 'D:\\Projects', pinned: true, projectId: '' },
    { id: 'a6', name: 'Poster Studio', kind: 'local', target: 'localhost:5173', pinned: true, projectId: 'work-2' },
    { id: 'a7', name: 'EventSeat dev server', kind: 'cmd', target: 'npm run dev', pinned: false, projectId: 'work-0' },
    { id: 'a8', name: 'EventSeat app', kind: 'local', target: 'localhost:3000', pinned: false, projectId: 'work-0' },
  ], stacks: [{ id: 's1', name: 'EventSeat Stack', projectId: 'work-0', members: ['a1', 'a2', 'a7', 'a8'] }] };
}

const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const text = (value: unknown): value is string => typeof value === 'string';
const common = (value: unknown): value is Record<string, unknown> => object(value) && text(value.id) && text(value.name) && text(value.projectId);

export function decodeQuick(value: unknown): QuickState | undefined {
  if (!object(value) || !Array.isArray(value.shortcuts) || !Array.isArray(value.stacks)
    || !value.shortcuts.every(item => common(item) && text(item.target) && typeof item.pinned === 'boolean'
      && kinds.some(([kind]) => kind === item.kind)
      && (item.nativeAppId === undefined || (item.kind === 'app' && text(item.nativeAppId))))
    || !value.stacks.every(item => common(item) && Array.isArray(item.members) && item.members.every(text))) return;
  return { shortcuts: value.shortcuts, stacks: value.stacks };
}
