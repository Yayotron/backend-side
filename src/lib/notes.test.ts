import { describe, expect, it } from 'vitest';

import {
  formatNoteDate,
  getPublishedNotes,
  getReadingTime,
  isNoteVisible,
  sortNotesNewestFirst,
} from './notes';

const published = { data: { date: new Date('2026-01-01'), draft: false } };
const draft = { data: { date: new Date('2026-02-01'), draft: true } };

describe('sortNotesNewestFirst', () => {
  it('sorts by date without mutating the input', () => {
    const notes = Object.freeze([published, draft]);
    expect(sortNotesNewestFirst(notes)).toEqual([draft, published]);
  });
});

describe('isNoteVisible', () => {
  it('keeps published notes in production and exposes drafts only outside it', () => {
    expect(
      [published, draft].filter((note) => isNoteVisible(note, true)),
    ).toEqual([published]);
    expect(
      [published, draft].filter((note) => isNoteVisible(note, false)),
    ).toEqual([published, draft]);
  });
});

describe('getReadingTime', () => {
  it('rounds partial minutes up', () => {
    const minute = 'word '.repeat(200);
    expect(getReadingTime(minute)).toBe(1);
    expect(getReadingTime(`${minute}extra`)).toBe(2);
  });

  it('lists only published notes, newest first', () => {
    const newest = { data: { date: new Date('2026-03-01'), draft: false } };
    expect(getPublishedNotes([published, draft, newest])).toEqual([
      newest,
      published,
    ]);
  });

  it('formats a note date as a UTC calendar day', () => {
    expect(formatNoteDate(new Date('2026-01-01T23:59:59Z'))).toBe('1 Jan 2026');
  });

  it('ignores punctuation and blank space when counting words', () => {
    expect(getReadingTime(' \n -- \t ... ')).toBe(0);
    expect(getReadingTime('A short note.')).toBe(1);
  });
});
