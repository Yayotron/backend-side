import type { CollectionEntry } from 'astro:content';

import { sitePath } from './site';

type NoteMetadata = Pick<CollectionEntry<'notes'>['data'], 'date' | 'draft'>;

export function sortNotesNewestFirst<T extends { data: NoteMetadata }>(
  notes: readonly T[],
): T[] {
  return [...notes].sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
}

export function isNoteVisible(
  note: { data: Pick<NoteMetadata, 'draft'> },
  production: boolean,
): boolean {
  return !production || !note.data.draft;
}

export function getPublishedNotes<T extends { data: NoteMetadata }>(
  notes: readonly T[],
): T[] {
  return sortNotesNewestFirst(
    notes.filter((note) => isNoteVisible(note, true)),
  );
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatNoteDate(date: Date): string {
  return dateFormatter.format(date);
}

export function getNotePath(id: string): string {
  return sitePath(`notes/${id}/`);
}

const wordsPerMinute = 200;
const wordSegmenter = new Intl.Segmenter('en', { granularity: 'word' });

export function getReadingTime(body: string): number {
  let wordCount = 0;
  for (const { isWordLike } of wordSegmenter.segment(body)) {
    if (isWordLike) wordCount++;
  }
  return Math.ceil(wordCount / wordsPerMinute);
}
