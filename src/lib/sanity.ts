import { readFile } from 'node:fs/promises';
import { createClient } from '@sanity/client';
import { CONTENT_QUERY } from './content-query';
import type { Lang } from './i18n';

export { CONTENT_QUERY };

export const sanityConfig = {
  projectId: (import.meta.env?.PUBLIC_SANITY_PROJECT_ID ?? process.env.PUBLIC_SANITY_PROJECT_ID) as string,
  // An empty value (`PUBLIC_SANITY_DATASET=` in .env or Vercel) means unset too
  dataset: (import.meta.env?.PUBLIC_SANITY_DATASET || process.env.PUBLIC_SANITY_DATASET || 'production') as string,
};

export const client = createClient({
  ...sanityConfig,
  apiVersion: '2025-01-01',
  useCdn: false,
  perspective: 'published',
});

/** A Sanity document as the site reads it: untyped fields, which content.ts shapes. */
export type Doc = { _id: string; _type: string; language?: string; [field: string]: any };

export type ContentStore = {
  byId: Map<string, Doc>;
  /** Every document of a type, optionally only those in one language. */
  ofType(type: string, lang?: Lang): Doc[];
};

export function makeStore(docs: Doc[]): ContentStore {
  const byId = new Map(docs.map((d) => [d._id, d]));
  return {
    byId,
    ofType: (type, lang) => docs.filter((d) => d._type === type && (!lang || d.language === lang)),
  };
}

let cached: Promise<ContentStore> | undefined;
let cachedAt = 0;

/**
 * All the site's content, fetched once per build. Under `astro dev` the copy
 * lasts only a few seconds, so a page reload shows what was just published.
 * Unit tests read the committed snapshot instead.
 */
export function loadContent(): Promise<ContentStore> {
  const stale = import.meta.env?.DEV && !process.env.CONTENT_SNAPSHOT && Date.now() - cachedAt > 2000;
  if (!cached || stale) {
    cachedAt = Date.now();
    cached = fetchContent();
  }
  return cached;
}

async function fetchContent(): Promise<ContentStore> {
  const docs: Doc[] = process.env.CONTENT_SNAPSHOT
    ? JSON.parse(await readFile('test/fixtures/content.json', 'utf8'))
    : await client.fetch(CONTENT_QUERY);
  return makeStore(docs);
}
