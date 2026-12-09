import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Guides and articles. One Markdown file per post in src/content/blog/; the file name is the URL slug.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().max(160), // shown in search results
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    author: z.string().default('Fiblee team'),
    product: z.enum(['operations', 'hr', 'crm']).optional(), // which product page the post supports
    tags: z.array(z.string()).default([]),
    image: z.string().optional(), // path under public/, used for sharing
    draft: z.boolean().default(false), // drafts show in dev only
  }),
});

export const collections = { blog };
