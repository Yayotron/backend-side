import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const labeledValue = z.object({ label: text, value: text });
const point = z.object({ x: z.number(), y: z.number() });
const diagram = z.object({
  title: text,
  description: text,
  nodes: z.array(
    point.extend({
      id: text,
      label: text,
      width: z.number().positive(),
      height: z.number().positive(),
      highlight: z.boolean().default(false),
    }),
  ),
  edges: z.array(
    z.object({
      from: text,
      to: text,
      points: z.tuple([point, point]).rest(point),
    }),
  ),
});

const project = z.object({
  title: text,
  summary: text,
  tags: z.array(text),
  links: z.array(z.object({ label: text, url: z.url() })),
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: z.discriminatedUnion('status', [
    project.extend({
      status: z.literal('delivered'),
      client: z.object({ name: text, logo: text.optional() }),
      years: text.optional(),
      role: text.optional(),
      order: z.number().int().positive(),
      metrics: z.array(labeledValue),
    }),
    project.extend({
      status: z.literal('in-progress'),
      phase: text,
      posterColor: z.enum(['primary', 'accent', 'support']),
      order: z.number().int().positive().optional(),
      targets: z.array(labeledValue),
      milestones: z.array(
        z.object({
          title: text,
          status: z.enum(['done', 'in-progress', 'next']),
        }),
      ),
      diagram: diagram.optional(),
    }),
    project.extend({
      status: z.literal('idea'),
      stage: z.enum(['researching', 'refining']),
      market: text,
    }),
  ]),
});

const notes = defineCollection({
  loader: glob({ base: './src/content/notes', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: text,
    date: z.union([z.date(), z.iso.date().transform((date) => new Date(date))]),
    summary: text,
    tag: text,
    draft: z.boolean().default(false),
    project: text.optional(),
  }),
});

export const collections = { projects, notes };
