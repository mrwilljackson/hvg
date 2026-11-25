// One-off: start the French content as copies of the English, ready to translate.
// Run from site/: node scripts/seed-fr.mjs   (refuses to overwrite existing French files)
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const EN = 'src/content';
const FR = 'src/content/fr';

function write(path, text) {
  if (existsSync(path)) throw new Error(`${path} already exists; not overwriting`);
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, text);
}

// Pages and FAQs: straight copies (FAQs keep their English file names)
for (const dir of ['pages', 'faqs']) {
  for (const file of readdirSync(join(EN, dir))) {
    mkdirSync(join(FR, dir), { recursive: true });
    if (existsSync(join(FR, dir, file))) throw new Error(`${FR}/${dir}/${file} already exists`);
    copyFileSync(join(EN, dir, file), join(FR, dir, file));
  }
}

// Testimonials: copies marked as translations
for (const file of readdirSync(join(EN, 'testimonials'))) {
  const text = readFileSync(join(EN, 'testimonials', file), 'utf8').replace(/\n*$/, '\n');
  write(join(FR, 'testimonials', file), `${text}translated: true\n`);
}

// Posts: copies paired with their English post; photo paths go up one more folder
for (const file of readdirSync(join(EN, 'posts'))) {
  const slug = file.replace(/\.mdoc$/, '');
  const text = readFileSync(join(EN, 'posts', file), 'utf8')
    .replace(/^---\n/, `---\ntranslationOf: ${slug}\n`)
    .replaceAll('../../assets/', '../../../assets/');
  write(join(FR, 'posts', file), text);
}

// Settings: only the parts that are words, plus empty French booking links
const settings = readFileSync(join(EN, 'settings.yaml'), 'utf8');
const block = (key) => {
  const m = settings.match(new RegExp(`^${key}:.*\\n(?:[ ].*\\n?)*`, 'm'));
  if (!m) throw new Error(`settings.yaml has no "${key}"`);
  return m[0].replace(/\n*$/, '\n');
};
write(
  join(FR, 'settings.yaml'),
  ['calendly:\n  coaching: null\n  discovery: null\n  facilitation: null\n  consulting: null\n', block('bookingFallback'), block('footer'), block('blogCta'), block('seo')].join(''),
);
// Photos: Keystatic only shows a photo that sits in the field's own folder, so the
// French entries get their own copies (a French upload then never replaces an English photo)
cpSync('src/assets/content/blog', 'src/assets/content/fr/blog', { recursive: true, errorOnExist: true, force: false });
for (const page of readdirSync('src/assets/content/pages')) {
  if (page === 'settings') continue;
  cpSync(join('src/assets/content/pages', page), join('src/assets/content/fr/pages', page), { recursive: true, errorOnExist: true, force: false });
}
for (const dir of ['pages', 'posts']) {
  for (const file of readdirSync(join(FR, dir))) {
    const path = join(FR, dir, file);
    const text = readFileSync(path, 'utf8')
      .replaceAll('/src/assets/content/pages/', '/src/assets/content/fr/pages/')
      .replaceAll('../../../assets/content/blog/', '../../../assets/content/fr/blog/');
    writeFileSync(path, text);
  }
}
console.log('French copies written under', FR);
