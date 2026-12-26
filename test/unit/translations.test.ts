import { describe, expect, it } from 'vitest';
import { getPosts } from '../../src/lib/posts';
import { getFaqs, getPage, getTestimonials, getTextSettings, type PageKey } from '../../src/lib/content';

const PAGES: PageKey[] = ['home', 'coaching', 'bookACall', 'story', 'faq', 'reviews', 'consulting', 'facilitation', 'privacy', 'terms', 'legal'];

// Fields that hold settings, not words
const NOT_WORDS = new Set(['image', 'focus', 'fabric', 'booking', 'href', 'option', 'showTestimonial', 'homeFeature', 'reviewsPage', 'translated', 'questions', 'name', 'slug', 'asset', 'hotspot', 'crop', 'style', 'level', 'listItem', 'marks']);
// Words that are the same in both languages
const SAME = new Set(['', 'faq', 'FAQ', 'Facilitation', 'facilitation', 'Blog', 'blog', 'Coaching', 'www.hannahgibbin.com', 'Hannah Gibbin', 'Sierra Leone', '6 or 12 months']);

/** Every piece of text in an entry, keyed by where it sits. Rich text is Portable Text: its spans' text is picked up like any other string. */
function texts(value: unknown, path = ''): Map<string, string> {
  const out = new Map<string, string>();
  const visit = (v: unknown, p: string, key: string) => {
    if (NOT_WORDS.has(key) || key.startsWith('_')) return;
    if (typeof v === 'string') out.set(p, v.trim());
    else if (Array.isArray(v)) v.forEach((x, i) => visit(x, `${p}[${i}]`, key));
    else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) visit(x, p ? `${p}.${k}` : k, k);
    }
  };
  visit(value, path, '');
  return out;
}

function expectTranslated(en: unknown, fr: unknown, label: string) {
  const english = texts(en);
  for (const [where, french] of texts(fr)) {
    // A span holding only punctuation (the full stop after a link) is the same in both languages
    if (SAME.has(french) || !/\p{L}/u.test(french)) continue;
    expect(french, `${label} ${where}`).not.toBe(english.get(where));
  }
}

describe('French pages and settings are translated', () => {
  for (const key of PAGES) {
    it(key, async () => expectTranslated(await getPage(key, 'en'), await getPage(key, 'fr'), key));
  }
  it('settings', async () => {
    const { booking: _en, ...en } = await getTextSettings('en');
    const { booking: _fr, ...fr } = await getTextSettings('fr');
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
  const NOW = new Date('2100-01-01');
  it('each names its English post, with its own title and body', async () => {
    const en = await getPosts('en', NOW);
    const fr = await getPosts('fr', NOW);
    expect(fr.length).toBeGreaterThan(0);
    for (const post of fr) {
      const twin = en.find((p) => p.slug === post.data.translationOf);
      expect(twin, `${post.slug} names its English post`).toBeTruthy();
      expect(post.slug, 'has a French slug').not.toBe(twin!.slug);
      expect(post.data.title).not.toBe(twin!.data.title);
      // Names and quotes recur across languages, so the body is judged whole
      const words = (body: unknown) => [...texts(body).values()].join(' ');
      expect(words(post.body)).not.toBe('');
      expect(words(post.body)).not.toBe(words(twin!.body));
    }
  });
});
