import type { CollectionEntry } from 'astro:content';

type Status = CollectionEntry<'projects'>['data']['status'];

export function groupProjectsByStatus<T extends { data: { status: Status } }>(
  projects: readonly T[],
): Record<Status, T[]> {
  const grouped: Record<Status, T[]> = {
    delivered: [],
    'in-progress': [],
    idea: [],
  };

  for (const project of projects) {
    grouped[project.data.status].push(project);
  }

  return grouped;
}
