// Each demo is one Markdown file. status: 'live' puts it on the site; 'draft' keeps it hidden.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const demos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/demos' }),
  schema: z.object({
    title: z.string(),
    status: z.enum(['draft', 'live']),
    order: z.number(),
    tags: z.array(z.string()),
    summary: z.string(),
    user: z.string(),
    metric: z.string(),
    evalScore: z.string().optional(), // e.g. "28 / 30"
    tryUrl: z.string().regex(/^(https:\/\/|\/)/).optional(), // a page on this site, or an external link
    loomUrl: z.url().optional(),
    repoUrl: z.url().optional(),
  }),
});

export const collections = { demos };
