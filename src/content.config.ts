import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsSchema } from '@deramond.dev/astro/docs';
import { ADVENT_DAY, LAST_DAY, dayId } from './advent.mjs';

// The docs loader's files, but for the days after today: their pages, cards, sitemap entries and search records are not
// built. `glob` itself, as docsLoader() types its pattern as a single string.
const later = Array.from({ length: LAST_DAY - ADVENT_DAY }, (_, i) => `!${dayId(ADVENT_DAY + 1 + i)}.mdx`);

export const collections = {
	docs: defineCollection({
		loader: glob({ base: './src/content/docs', pattern: ['**/[^_]*.{md,mdx}', ...later] }),
		schema: docsSchema({
			// Days open with their story: the description stays for meta tags and cards.
			extend: z.object({ hideDescription: z.boolean().default(true) }),
		}),
	}),
};
