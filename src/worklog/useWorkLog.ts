import { workspaceKeys } from '../storage/keys';
import type { Space } from '../shell/navigation';
import type { Project } from '../projects/model';
import { useLocalRecord } from '../storage/useLocalRecord';

export interface LogEntry { id: string; space: Space; day: string; at: number; text: string; projectId: string; tags: readonly string[] }
export interface DayReview { space: Space; day: string; reflection: string; closed: boolean }
interface State { entries: readonly LogEntry[]; reviews: readonly DayReview[] }

const text = (value: unknown): value is string => typeof value === 'string';
const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const spaceValue = (value: unknown) => value === 'work' || value === 'personal';
const isDay = (value: unknown) => text(value) && /^\d{4}-\d{2}-\d{2}$/.test(value);

function decode(value: unknown): State | undefined {
  if (!object(value) || !Array.isArray(value.entries) || !Array.isArray(value.reviews)
    || !value.entries.every(entry => object(entry) && text(entry.id) && spaceValue(entry.space) && isDay(entry.day)
      && typeof entry.at === 'number' && Number.isFinite(entry.at) && text(entry.text) && text(entry.projectId)
      && Array.isArray(entry.tags) && entry.tags.every(text))
    || !value.reviews.every(review => object(review) && spaceValue(review.space) && isDay(review.day)
      && text(review.reflection) && typeof review.closed === 'boolean')) return;
  return { entries: value.entries, reviews: value.reviews };
}

export function useWorkLog(space: Space, today: string, projects: readonly Project[]) {
  const data = useLocalRecord<State>({
    key: workspaceKeys.worklog, seed: () => ({ entries: [], reviews: [] }), decode,
    errorMessage: 'Your Work Log could not be saved. Existing data has not been overwritten.',
  });
  const entries = data.state.entries.filter(entry => entry.space === space);
  const reviews = data.state.reviews.filter(review => review.space === space);

  function add(raw: string) {
    const input = raw.trim();
    if (!input) return false;
    const tags = Array.from(new Set(Array.from(input.matchAll(/#([\w-]+)/g), match => match[1].toLowerCase())));
    const mention = /@([\w-]+)/.exec(input)?.[1]?.toLowerCase();
    const projectId = projects.find(project => project.name.replace(/\s+/g, '').toLowerCase() === mention)?.id ?? '';
    const content = input.replace(/#[\w-]+/g, '').replace(projectId ? /@[\w-]+/ : /$^/, '').replace(/\s+/g, ' ').trim() || input;
    return data.update(previous => ({ ...previous, entries: [...previous.entries, {
      id: crypto.randomUUID(), space, day: today, at: Date.now(), text: content, projectId, tags,
    }] }));
  }

  function remove(entry: LogEntry) {
    if (entry.space !== space || entry.day !== today) return false;
    return data.update(previous => ({ ...previous, entries: previous.entries.filter(item => item.id !== entry.id) }));
  }

  function changeReview(changes: Partial<Pick<DayReview, 'reflection' | 'closed'>>) {
    return data.update(previous => {
      const current = previous.reviews.find(review => review.day === today && review.space === space);
      const review = { space, day: today, reflection: '', closed: false, ...current, ...changes };
      return { ...previous, reviews: [...previous.reviews.filter(item => item.day !== today || item.space !== space), review] };
    });
  }

  return { allEntries: data.state.entries, entries, reviews, add, remove, changeReview, error: data.error };
}

export type WorkLogFlow = ReturnType<typeof useWorkLog>;
