import { describe, expect, it } from 'vitest';

import { getReadingTime, isNoteVisible, sortNotesNewestFirst } from './notes';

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

  it('ignores punctuation and blank space when counting words', () => {
    expect(getReadingTime(' \n -- \t ... ')).toBe(0);
    expect(getReadingTime('A short note.')).toBe(1);
  });
});
