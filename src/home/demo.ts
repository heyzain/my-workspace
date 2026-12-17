import type { Space } from '../shell/navigation';

interface Project {
  name: string; detail: string; color: string; task: string; last: string; next: string; resources: readonly string[];
}

export const demo: Record<Space, {
  projects: readonly Project[];
  tasks: readonly { title: string; project: string; status: 'planned' | 'progress'; carry?: boolean }[];
  deadlines: readonly { month: string; day: number; label: string }[];
  recent?: string;
}> = {
  work: {
    projects: [
      { name: 'EventSeat', detail: 'Event and seat booking platform.', color: '#2F5BD9', task: 'Implement booking flow',
        last: 'Validated database schema and API tests.', next: 'Connect seat selection to the reservation flow.',
        resources: ['VS Code', 'GitHub', 'EventSeat dev server', 'EventSeat app'] },
      { name: 'My Workspace', detail: 'Local-first desktop productivity environment.', color: '#8A5A2B', task: 'UI specification',
        last: 'Drafted home screen and dock concept.', next: 'Review the UI specification.', resources: ['Figma', 'Notion'] },
      { name: 'Poster Studio', detail: 'Content planning and poster management application.', color: '#B4437A', task: 'Issue triage',
        last: 'Exported the November poster set.', next: 'Go through open issues.', resources: ['GitHub', 'Poster Studio'] },
    ],
    tasks: [
      { title: 'Complete API integration for EventSeat', project: 'EventSeat · ● Current work', status: 'progress', carry: true },
      { title: 'Review My Workspace UI specification', project: 'My Workspace', status: 'planned' },
      { title: 'Check Poster Studio issues', project: 'Poster Studio', status: 'planned' },
    ],
    deadlines: [
      { month: 'NOV', day: 25, label: 'Review My Workspace UI' },
      { month: 'NOV', day: 27, label: 'Prepare implementation plan' },
      { month: 'DEC', day: 1, label: 'EventSeat milestone review' },
    ],
    recent: 'Resumed EventSeat: Implement booking flow · today 09:30',
  },
  personal: {
    projects: [{ name: 'Reading List', detail: 'Books and long reads for the year.', color: '#4A6FA5', task: 'Chapter 4',
      last: 'Finished chapter 3.', next: 'Start chapter 4.', resources: [] }],
    tasks: [
      { title: 'Read chapter 4', project: 'Reading List', status: 'planned' },
      { title: 'Plan the weekend run', project: 'No project', status: 'planned' },
    ],
    deadlines: [{ month: 'NOV', day: 29, label: 'Return library books' }],
  },
};
