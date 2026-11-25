import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The same fields in both languages; a French post also names its English twin.
const postSchema = ({ image }: SchemaContext) =>
  z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string().optional().default(''),
    // Optional: Keystatic leaves the image out (or null) when none is chosen
    cover: z
      .object({ image: image().nullish(), alt: z.string().nullish() })
      .nullish()
      .transform((c) => (c?.image ? { image: c.image, alt: c.alt ?? '' } : null)),
    draft: z.boolean().default(true),
    translationOf: z.string().nullish(),
  });

const posts = defineCollection({
  loader: glob({ pattern: '**/*.mdoc', base: './src/content/posts' }),
  schema: postSchema,
});

const postsFr = defineCollection({
  loader: glob({ pattern: '**/*.mdoc', base: './src/content/fr/posts' }),
  schema: postSchema,
});

export const collections = { posts, postsFr };
