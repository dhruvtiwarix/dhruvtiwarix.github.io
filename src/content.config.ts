import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Journey chapters → src/content/journey/*.md
 * `order` controls the timeline (ascending, oldest first).
 * The body is shown under "Read the full note" in the GUI and
 * by `cat journey/<file>` in the terminal.
 */
const journey = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/journey' }),
  schema: z.object({
    title: z.string(),
    period: z.string(),
    context: z.string(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    order: z.number(),
  }),
});

/**
 * Projects → src/content/projects/*.md
 * `order` controls display order (ascending). `featured` spans the grid.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    year: z.string(),
    status: z.string(),
    stack: z.array(z.string()).default([]),
    repo: z.url().optional(),
    live: z.url().optional(),
    featured: z.boolean().default(false),
    order: z.number(),
  }),
});

export const collections = { journey, projects };
