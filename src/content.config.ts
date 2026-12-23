import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Колекція для майбутніх власних нотаток і статей (Markdown).
 * Додайте перший .md файл у src/content/notes/, щоб запустити власний блог.
 */
const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { notes };
