import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { newsCategories } from './data/news';


const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    category: z.enum(newsCategories),
    product: z.enum(['travelut', 'headway', 'jamtime', 'glow', 'wanted', 'escape-baron-von-toast']).optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { news };
