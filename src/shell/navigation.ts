import { FolderKanban, House, Inbox, LayoutGrid, NotebookPen, Settings, Sun } from 'lucide-react';

export type Space = 'work' | 'personal';

export const pages = {
  home: { label: 'Home', icon: House, summary: 'Pick up where you left off.' },
  day: { label: 'My Day', icon: Sun, summary: 'Plan today and review your work log.' },
  inbox: { label: 'Inbox', icon: Inbox, summary: 'Captured ideas and tasks waiting to be sorted.' },
  projects: { label: 'Projects', icon: FolderKanban, summary: 'A working space for each project.' },
  notes: { label: 'Notes', icon: NotebookPen, summary: 'Write freely and link a note to a project.' },
  quick: { label: 'Quick Access', icon: LayoutGrid, summary: 'Shortcuts and stacks for the tools you use.' },
  settings: { label: 'Settings', icon: Settings, summary: 'Appearance and data.' },
} as const;

export type Page = keyof typeof pages;
export const pageOrder: readonly Page[] = ['home', 'day', 'inbox', 'projects', 'notes', 'quick', 'settings'];
