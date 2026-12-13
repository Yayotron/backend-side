import type { CollectionEntry } from 'astro:content';

import {
  gatewayDescription,
  gatewayEdges,
  gatewayNodes,
} from './component-examples';
import type { DiagramEdge, DiagramNode } from './diagram';

type Status = CollectionEntry<'projects'>['data']['status'];

interface ProjectDiagram {
  title: string;
  description: string;
  nodes: readonly DiagramNode[];
  edges: readonly DiagramEdge[];
}

export function getProjectDiagram({
  id,
  data,
}: CollectionEntry<'projects'>): ProjectDiagram | undefined {
  if (data.status !== 'in-progress') return undefined;
  if (data.diagram) return data.diagram;
  if (id !== 'model-gateway') return undefined;

  return {
    title: 'Illustrative Model gateway architecture',
    description: gatewayDescription,
    nodes: gatewayNodes,
    edges: gatewayEdges,
  };
}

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

export function sortByOrder<T extends { data: object }>(
  projects: readonly T[],
): T[] {
  const orderOf = ({ data }: T): number =>
    'order' in data && typeof data.order === 'number' ? data.order : 0;

  return [...projects].sort((a, b) => orderOf(a) - orderOf(b));
}
