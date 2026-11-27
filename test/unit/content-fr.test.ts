import { describe, expect, it } from 'vitest';
import { getFaqs, getPage, getTestimonials, getTextSettings, mergeCalendly, pageSource } from '../../src/lib/content';

describe('reading French content', () => {
  it('reads the French copy of a page', async () => {
    const fr = await getPage('coaching', 'fr');
    expect(fr).toBeTruthy();
    expect(pageSource('coaching', 'fr')).toBe('page-coaching-fr');
    expect(pageSource('coaching')).toBe('page-coaching-en');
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
