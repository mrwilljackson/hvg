import { mkdirSync, writeFileSync } from 'node:fs';
import { createClient } from '@sanity/client';
import { CONTENT_QUERY } from '../../src/lib/content-query';
import { readEnv } from './env';

/** Writes what the site would fetch, published only, to test/fixtures/content.json (sorted by _id so diffs stay small). */
const env = readEnv(['PUBLIC_SANITY_PROJECT_ID'], ['PUBLIC_SANITY_DATASET', 'SANITY_WRITE_TOKEN']);
const client = createClient({
  projectId: env.PUBLIC_SANITY_PROJECT_ID,
  dataset: env.PUBLIC_SANITY_DATASET ?? 'production',
  token: env.SANITY_WRITE_TOKEN,
  apiVersion: '2025-02-19',
  useCdn: false,
  perspective: 'published',
});

const docs = await client.fetch<{ _id: string }[]>(CONTENT_QUERY);
docs.sort((a, b) => (a._id < b._id ? -1 : a._id > b._id ? 1 : 0));
mkdirSync('test/fixtures', { recursive: true });
writeFileSync('test/fixtures/content.json', JSON.stringify(docs, null, 2) + '\n');
console.log(`Wrote ${docs.length} documents to test/fixtures/content.json.`);
