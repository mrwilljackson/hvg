import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import config, { SLUG_NOTE, frKey, inLang } from '../../keystatic.config';
import { getFaqs, getPage, getTestimonials, getTextSettings, mergeCalendly, pageSource } from '../../src/lib/content';

const PAGES = ['home', 'coaching', 'bookACall', 'story', 'faq', 'reviews', 'consulting', 'facilitation', 'privacy', 'terms'];

describe('French in the admin', () => {
  const singletons = config.singletons as Record<string, any>;
  const collections = config.collections as Record<string, any>;

  it('has a French copy of every page, the settings and each list', () => {
    for (const key of PAGES) expect(singletons[`${key}Fr`], key).toBeTruthy();
    expect(singletons.settingsFr).toBeTruthy();
    for (const key of ['faqsFr', 'testimonialsFr', 'postsFr']) expect(collections[key], key).toBeTruthy();
  });

  it('stores French entries under src/content/fr', () => {
    expect(singletons.coachingFr.path).toBe('src/content/fr/pages/coaching');
    expect(collections.testimonialsFr.path).toBe('src/content/fr/testimonials/*');
    expect(collections.postsFr.path).toBe('src/content/fr/posts/*');
    expect(singletons.coaching.path).toBe('src/content/pages/coaching');
  });

  // Keystatic keeps a relationship's target list private, so these check the
  // helper every relationship uses, and that none names a list directly.
  it('lets French quote and FAQ blocks pick only French entries', () => {
    expect(frKey('testimonials')).toBe('testimonials');
    expect(inLang('fr', () => frKey('testimonials'))).toBe('testimonialsFr');
    expect(inLang('fr', () => frKey('faqs'))).toBe('faqsFr');
    const source = readFileSync('keystatic.config.ts', 'utf8');
    const direct = [...source.matchAll(/collection: '(testimonials|faqs)'/g)];
    expect(direct).toEqual([]);
  });

  it('marks French testimonials as translations, and pairs French posts with English ones', () => {
    expect(collections.testimonialsFr.schema.translated).toBeTruthy();
    expect(collections.testimonials.schema.translated).toBeUndefined();
    expect(collections.postsFr.schema.translationOf).toBeTruthy();
    expect(collections.posts.schema.translationOf).toBeUndefined();
  });

  it('warns that a French FAQ or testimonial file name must match the English one', () => {
    expect(inLang('fr', () => SLUG_NOTE('x'))).toMatch(/English version's file name/);
    expect(SLUG_NOTE('x')).toMatch(/Do not change it later/);
  });
});

describe('reading French content', () => {
  it('reads the French copy of a page', async () => {
    const fr = await getPage('coaching', 'fr');
    expect(fr).toBeTruthy();
    expect(pageSource('coaching', 'fr')).toBe('fr/pages/coaching.yaml');
  });

  // Hannah may add an English FAQ or testimonial first, so only the French side is checked:
  // a French entry whose file name has no English twin would never be found by a block
  it('names every French FAQ and testimonial after its English twin', async () => {
    const slugs = async (get: typeof getFaqs | typeof getTestimonials, lang: 'en' | 'fr') => new Set((await get(lang)).map((x) => x.slug));
    for (const get of [getFaqs, getTestimonials]) {
      const english = await slugs(get, 'en');
      for (const slug of await slugs(get, 'fr')) expect(english.has(slug), slug).toBe(true);
    }
  });

  it('reads the French text settings', async () => {
    const s = await getTextSettings('fr');
    expect(s.footer).toBeTruthy();
    expect(Object.keys(s.calendly).sort()).toEqual(['coaching', 'consulting', 'discovery', 'facilitation']);
  });
});

describe('French booking links', () => {
  const en = { coaching: 'https://calendly.com/en-c', discovery: 'https://calendly.com/en-d', facilitation: null, consulting: 'https://calendly.com/en-k' };

  it('uses the French link where there is one', () => {
    const fr = { coaching: 'https://calendly.com/fr-c', discovery: '', facilitation: null, consulting: null };
    const merged = mergeCalendly(en, fr);
    expect(merged.coaching).toEqual({ url: 'https://calendly.com/fr-c', fallback: false });
  });

  it('falls back to the English link, and says so, where there is none', () => {
    const merged = mergeCalendly(en, { coaching: null, discovery: '', facilitation: null, consulting: null });
    expect(merged.discovery).toEqual({ url: 'https://calendly.com/en-d', fallback: true });
    expect(merged.facilitation).toEqual({ url: null, fallback: false });
  });

  it('never marks English links as a fallback', () => {
    const merged = mergeCalendly(en, null);
    expect(merged.coaching).toEqual({ url: 'https://calendly.com/en-c', fallback: false });
  });
});
