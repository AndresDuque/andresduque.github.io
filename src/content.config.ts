import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    archived: z.boolean().default(false),
    image: z.object({
      src: z.string().startsWith('/'),
      alt: z.string().min(1),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    }).optional(),
    tags: z.array(z.string()).default([]),
    categories: z.array(z.string()).default([]),
    lang: z.enum(['en', 'fr']).default('en'),
    gallery: z.boolean().default(false),
  }).refine((post) => !post.updated || post.updated >= post.date, {
    message: 'The updated date must be on or after the original publication date.',
    path: ['updated'],
  }),
});

export const collections = { blog };
