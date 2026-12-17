import { AppWindow, BookOpen, CodeXml, Figma, Folder, FolderOpen, GitBranch, Github,
  Globe, Image, Server, Terminal } from 'lucide-react';
import type { Shortcut } from './model';

const icons = { app: AppWindow, site: Globe, folder: Folder, repo: GitBranch, local: Server, cmd: Terminal } as const;
const brands = [['code', CodeXml], ['github', Github], ['figma', Figma], ['notion', BookOpen],
  ['poster', Image], ['explorer', FolderOpen]] as const;
const colors = ['#7AA7FF', '#FF8FC0', '#B79CFF', '#F2C14E', '#8FB4E8', '#E0A878'] as const;
const cards = ['#2F6FDB', '#B4437A', '#7A4DD8', '#9A5B00', '#4A6FA5', '#8A5A2B'] as const;

export function shortcutIcon(shortcut: Shortcut) {
  const name = shortcut.name.toLowerCase();
  return brands.find(([label]) => name.includes(label))?.[1] ?? icons[shortcut.kind];
}
export const dockColor = (index: number) => colors[index % colors.length];
export const cardColor = (index: number) => cards[index % cards.length];
