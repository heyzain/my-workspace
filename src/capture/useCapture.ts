import { workspaceKeys } from '../storage/keys';
import { useState } from 'react';
import type { Space } from '../shell/navigation';
import { useLocalRecord } from '../storage/useLocalRecord';
import { decodeCapture, seedCapture, types, type Capture, type Note } from './model';

export function useCapture(space: Space) {
  const data = useLocalRecord({
    key: workspaceKeys.capture, seed: seedCapture, decode: decodeCapture,
    errorMessage: 'Your captures or notes could not be saved. Existing data has not been overwritten.',
  });
  const [selectedId, setSelectedId] = useState<string>();
  const inbox = data.state.inbox.filter(item => item.space === space);
  const notes = data.state.notes.filter(item => item.space === space);
  const selected = notes.find(note => note.id === selectedId) ?? notes[0];

  function capture(text: string, requestedKind: string) {
    const kind = types.find(([item]) => item === requestedKind)?.[0] ?? 'idea';
    return data.update(previous => ({ ...previous, inbox: [{ id: crypto.randomUUID(), space, text, kind }, ...previous.inbox] }));
  }

  function dismiss(item: Capture) {
    return data.update(previous => ({ ...previous, inbox: previous.inbox.filter(entry => entry.id !== item.id) }));
  }

  function toNote(item: Capture) {
    const note: Note = { id: crypto.randomUUID(), space: item.space, title: item.text, body: '', projectId: '' };
    const saved = data.update(previous => ({ inbox: previous.inbox.filter(entry => entry.id !== item.id), notes: [note, ...previous.notes] }));
    if (saved) setSelectedId(note.id);
    return saved;
  }

  function addNote(projectId = '') {
    const note: Note = { id: crypto.randomUUID(), space, title: 'Untitled note', body: '', projectId };
    const saved = data.update(previous => ({ ...previous, notes: [note, ...previous.notes] }));
    if (saved) setSelectedId(note.id);
    return saved;
  }

  function edit(note: Note, changes: Partial<Pick<Note, 'title' | 'body' | 'projectId'>>) {
    return data.update(previous => ({ ...previous, notes: previous.notes.map(item => item.id === note.id ? { ...item, ...changes } : item) }));
  }

  function removeNote(note: Note) {
    return data.update(previous => ({ ...previous, notes: previous.notes.filter(item => item.id !== note.id) }));
  }

  return { allNotes: data.state.notes, inbox, notes, selected, select: setSelectedId, capture, dismiss, toNote, addNote, edit, removeNote, error: data.error };
}
