// Lists English content that has no French version yet. Never fails: Hannah may
// publish in English first. Run from site/: npm run check:translations
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CONTENT_TYPES } from '../src/lib/content-query';
import type { ContentStore, Doc } from '../src/lib/sanity';

const PAGE_TYPES = CONTENT_TYPES.filter((t) => t.startsWith('page'));
const slugOf = (d: Doc): string | undefined => d.slug?.current;
const has = (docs: Doc[], d: Doc) => docs.some((o) => slugOf(o) === slugOf(d));

/** `pageBookACall` -> `bookACall`: the page's key, as it appears in its document id. */
const pageKey = (type: string) => type.slice(4, 5).toLowerCase() + type.slice(5);

/** One line per English page, FAQ, testimonial or published post with no French twin. */
export function missingTranslations(store: ContentStore): string[] {
  const missing: string[] = [];
  const line = (label: string, name: string) => missing.push(`${label} "${name}" has no French version`);

  // Pages: page-<key>-en pairs with page-<key>-fr
  for (const type of PAGE_TYPES) {
    for (const en of store.ofType(type, 'en')) {
      if (!store.ofType(type, 'fr').some((fr) => fr._id === en._id.replace(/-en$/, '-fr'))) line('Page', pageKey(type));
    }
  }
  // FAQs and testimonials: the French one shares its English twin's slug
  for (const [type, label, field] of [['faq', 'FAQ', 'question'], ['testimonial', 'Testimonial', 'name']] as const) {
    const french = store.ofType(type, 'fr');
    for (const en of store.ofType(type, 'en')) if (!has(french, en)) line(label, en[field]);
  }
  // Posts: a French post points at its English twin's _id
  const twins = new Set(store.ofType('post', 'fr').map((p) => p.translationOf?._ref));
  for (const en of store.ofType('post', 'en')) if (!twins.has(en._id)) line('Post', en.title);
  return missing;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const { loadContent } = await import('../src/lib/sanity');
  const missing = missingTranslations(await loadContent());
  console.log(missing.length ? missing.join('\n') : 'Every English page, FAQ, testimonial and published post has a French version.');
}
