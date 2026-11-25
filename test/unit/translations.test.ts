import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getFaqs, getPage, getTestimonials, getTextSettings, type PageKey } from '../../src/lib/content';

const PAGES: PageKey[] = ['home', 'coaching', 'bookACall', 'story', 'faq', 'reviews', 'consulting', 'facilitation', 'privacy', 'terms'];

// Fields that hold settings, not words
const NOT_WORDS = new Set(['image', 'focus', 'fabric', 'booking', 'href', 'option', 'showTestimonial', 'homeFeature', 'reviewsPage', 'translated', 'questions', 'name', 'slug']);
// Words that are the same in both languages
const SAME = new Set(['', 'faq', 'FAQ', 'Facilitation', 'facilitation', 'Blog', 'blog', 'Coaching', 'www.hannahgibbin.com', 'Hannah Gibbin', 'Sierra Leone', '6 or 12 months']);

/** Every piece of text in an entry, keyed by where it sits. Rich text is reduced to its words. */
function texts(value: unknown, path = ''): Map<string, string> {
  const out = new Map<string, string>();
  const visit = (v: unknown, p: string, key: string) => {
    if (NOT_WORDS.has(key)) return;
    if (typeof v === 'string') out.set(p, v.trim());
    else if (Array.isArray(v)) v.forEach((x, i) => visit(x, `${p}[${i}]`, key));
    else if (v && typeof v === 'object') {
      const node = (v as { node?: unknown }).node;
      if (node) {
        const words: string[] = [];
        (function walk(n: any) {
          if (n?.type === 'text' && typeof n.attributes?.content === 'string') words.push(n.attributes.content);
          if (n?.type === 'tag') for (const a of ['text', 'buttonLabel']) if (n.attributes?.[a]) words.push(n.attributes[a]);
          for (const c of n?.children ?? []) walk(c);
        })(node);
        words.forEach((w, i) => out.set(`${p}#${i}`, w.trim()));
      } else for (const [k, x] of Object.entries(v)) visit(x, p ? `${p}.${k}` : k, k);
    }
  };
  visit(value, path, '');
  return out;
}

function expectTranslated(en: unknown, fr: unknown, label: string) {
  const english = texts(en);
  for (const [where, french] of texts(fr)) {
    if (SAME.has(french)) continue;
    expect(french, `${label} ${where}`).not.toBe(english.get(where));
  }
}

describe('French pages and settings are translated', () => {
  for (const key of PAGES) {
    it(key, async () => expectTranslated(await getPage(key, 'en'), await getPage(key, 'fr'), key));
  }
  it('settings', async () => {
    const { calendly: _en, ...en } = await getTextSettings('en');
    const { calendly: _fr, ...fr } = await getTextSettings('fr');
    expectTranslated(en, fr, 'settings');
  });
});

describe('French FAQs and testimonials are translated', () => {
  it('FAQs', async () => {
    const en = await getFaqs('en');
    for (const f of await getFaqs('fr')) expectTranslated(en.find((x) => x.slug === f.slug), f, f.slug);
  });
  it('testimonials, each marked as a translation', async () => {
    const en = await getTestimonials('en');
    for (const t of await getTestimonials('fr')) {
      expectTranslated(en.find((x) => x.slug === t.slug), t, t.slug);
      expect(t.translated, t.slug).toBe(true);
    }
  });
});

describe('French blog posts are translated', () => {
  const dir = 'src/content/fr/posts';
  const files = readdirSync(dir);
  const field = (text: string, key: string) => text.match(new RegExp(`^${key}: (.*)$`, 'm'))?.[1];
  const body = (text: string) => text.split(/^---$/m).slice(2).join('---').trim();

  for (const file of files) {
    it(file, () => {
      const fr = readFileSync(join(dir, file), 'utf8');
      const twin = field(fr, 'translationOf');
      expect(twin, 'names its English post').toBeTruthy();
      const en = readFileSync(join('src/content/posts', `${twin}.mdoc`), 'utf8');
      expect(file, 'has a French file name').not.toBe(`${twin}.mdoc`);
      expect(field(fr, 'title')).not.toBe(field(en, 'title'));
      expect(body(fr)).not.toBe(body(en));
    });
  }
});
