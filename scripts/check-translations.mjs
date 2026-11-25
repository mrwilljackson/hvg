// Lists English content that has no French version yet. Never fails: Hannah may
// publish in English first. Run from site/: npm run check:translations
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const list = (dir) => (existsSync(dir) ? readdirSync(dir) : []);

/** One line per English page, FAQ, testimonial or published post with no French twin. */
export function missingTranslations(root) {
  const missing = [];
  // Pages, FAQs and testimonials: the French file has the same name
  for (const dir of ['pages', 'faqs', 'testimonials']) {
    for (const file of list(join(root, dir))) {
      if (!existsSync(join(root, 'fr', dir, file))) missing.push(`${dir}/${file} has no French version`);
    }
  }
  // Posts: a French post names its English twin; English drafts don't need one yet
  const twins = new Set(
    list(join(root, 'fr', 'posts')).map((f) => readFileSync(join(root, 'fr', 'posts', f), 'utf8').match(/^translationOf: (.+)$/m)?.[1].trim()),
  );
  for (const file of list(join(root, 'posts'))) {
    const text = readFileSync(join(root, 'posts', file), 'utf8');
    if (/^draft: true$/m.test(text)) continue;
    if (!twins.has(file.replace(/\.mdoc$/, ''))) missing.push(`posts/${file} has no French version`);
  }
  return missing;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const missing = missingTranslations('src/content');
  console.log(missing.length ? missing.join('\n') : 'Every English page, FAQ, testimonial and published post has a French version.');
}
