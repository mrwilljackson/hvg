import { createHash } from 'node:crypto';
import { createReadStream, readFileSync } from 'node:fs';
import path from 'node:path';
import { createClient } from '@sanity/client';
import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';
import { PAGE_TYPES, type PageKey } from '../../studio/schemas/pages';
import { buildDocuments, type Entries, type KeystaticContent, type Lang } from './build-documents';
import { contentTypeFor } from './content-type';
import { readEnv } from './env';

/*
 * One-off, safe to repeat: uploads each photo once (reusing an asset Sanity
 * already holds), then replaces every document in one transaction.
 */

const env = readEnv(['PUBLIC_SANITY_PROJECT_ID', 'SANITY_WRITE_TOKEN'], ['PUBLIC_SANITY_DATASET']);
const client = createClient({
  projectId: env.PUBLIC_SANITY_PROJECT_ID,
  dataset: env.PUBLIC_SANITY_DATASET ?? 'production',
  token: env.SANITY_WRITE_TOKEN,
  apiVersion: '2025-02-19',
  useCdn: false,
});

const reader = createReader(process.cwd(), keystaticConfig);

async function readKeystatic(): Promise<KeystaticContent> {
  const singletons = reader.singletons as Record<string, { read(): Promise<any> }>;
  const must = async (key: string) => {
    const value = await singletons[key].read();
    if (!value) throw new Error(`Keystatic has no content for "${key}"`);
    return value;
  };
  const pages = { en: {}, fr: {} } as Record<Lang, Record<PageKey, any>>;
  for (const key of Object.keys(PAGE_TYPES) as PageKey[]) {
    pages.en[key] = await must(key);
    pages.fr[key] = await must(`${key}Fr`);
  }
  const collections = reader.collections as Record<string, { all(): Promise<{ slug: string; entry: any }[]> }>;
  const all = async (name: string): Promise<Entries> => (await collections[name].all()).map(({ slug, entry }) => ({ slug, entry }));
  // A post's body is a function in the reader; the other Markdoc fields arrive as { node } already.
  const posts = async (name: string): Promise<Entries> =>
    Promise.all((await all(name)).map(async ({ slug, entry }) => ({ slug, entry: { ...entry, content: await entry.content() } })));
  return {
    pages,
    settings: await must('settings'),
    settingsFr: await must('settingsFr'),
    faqs: { en: await all('faqs'), fr: await all('faqsFr') },
    testimonials: { en: await all('testimonials'), fr: await all('testimonialsFr') },
    posts: { en: await posts('posts'), fr: await posts('postsFr') },
    fabrics: await all('fabrics'),
  };
}

let created = 0;
let reused = 0;

/** Existing assets are found by file name and content hash, so a second run uploads nothing. */
async function upload(relativePath: string): Promise<string> {
  const file = path.resolve(process.cwd(), relativePath);
  const filename = path.basename(file);
  const sha1 = createHash('sha1').update(readFileSync(file)).digest('hex');
  const existing = await client.fetch<string | null>(
    '*[_type in ["sanity.imageAsset","sanity.fileAsset"] && originalFilename == $name && sha1hash == $h][0]._id',
    { name: filename, h: sha1 },
  );
  if (existing) {
    reused++;
    return existing;
  }
  // SVGs are uploaded as images too, which is how the schema holds them.
  const asset = await client.assets.upload('image', createReadStream(file), { filename, contentType: contentTypeFor(file) });
  created++;
  return asset._id;
}

const documents = await buildDocuments(await readKeystatic(), upload);

const transaction = client.transaction();
for (const doc of documents) transaction.createOrReplace(doc as any);
await transaction.commit();

const drafts = documents.filter((d) => d._id.startsWith('drafts.')).length;
console.log(`Migrated ${documents.length} documents (${drafts} as drafts).`);
console.log(`Assets: ${created} new, ${reused} already in Sanity.`);
