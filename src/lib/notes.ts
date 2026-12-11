import type { CollectionEntry } from 'astro:content';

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

const wordsPerMinute = 200;
const wordSegmenter = new Intl.Segmenter('en', { granularity: 'word' });

export function getReadingTime(body: string): number {
  let wordCount = 0;
  for (const { isWordLike } of wordSegmenter.segment(body)) {
    if (isWordLike) wordCount++;
  }
  return Math.ceil(wordCount / wordsPerMinute);
}
