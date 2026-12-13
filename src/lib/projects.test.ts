import { describe, expect, it } from 'vitest';

import { groupProjectsByStatus, sortByOrder } from './projects';

describe('groupProjectsByStatus', () => {
  it('groups entries by status without changing their order within a group', () => {
    const first = { id: 'first', data: { status: 'delivered' } } as const;
    const second = { id: 'second', data: { status: 'delivered' } } as const;
    const prototype = {
      id: 'prototype',
      data: { status: 'in-progress' },
    } as const;
    const idea = { id: 'idea', data: { status: 'idea' } } as const;

    expect(groupProjectsByStatus([first, prototype, idea, second])).toEqual({
      delivered: [first, second],
      'in-progress': [prototype],
      idea: [idea],
    });
  });

  it('keeps empty sections available even when there are no entries', () => {
    expect(groupProjectsByStatus([])).toEqual({
      delivered: [],
      'in-progress': [],
      idea: [],
    });
  });
});

describe('sortByOrder', () => {
  it('sorts by the order field without changing the input', () => {
    const second = { data: { order: 2 } };
    const first = { data: { order: 1 } };
    const input = [second, first];

    expect(sortByOrder(input)).toEqual([first, second]);
    expect(input).toEqual([second, first]);
  });
});
