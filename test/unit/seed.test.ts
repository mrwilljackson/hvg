import { describe, expect, it } from 'vitest';
import { getFabric, getPage, getTestimonials, type PageKey } from '../../src/lib/content';
import { resolveImage } from '../../src/lib/images';

describe('seeded content', () => {
  it('has all 11 testimonials from the copy document', async () => {
    expect(await getTestimonials()).toHaveLength(11);
  });

  it('features only Roseline\'s clarity quote on the home page', async () => {
    const home = (await getTestimonials()).filter((t) => t.homeFeature);
    expect(home).toHaveLength(1);
    expect(home[0].quote.startsWith('I was really surprised by how much clarity')).toBe(true);
  });

  // Hannah chooses which testimonials appear on the reviews page in Keystatic,
  // so this checks there is something to show rather than which ones.
  it('has at least one testimonial on the reviews page', async () => {
    const reviews = (await getTestimonials()).filter((t) => t.reviewsPage);
    expect(reviews.length).toBeGreaterThan(0);
    for (const t of reviews) expect(t.quote.trim()).not.toBe('');
  });

  it('loads every page', async () => {
    const keys: PageKey[] = ['home', 'coaching', 'bookACall', 'story', 'faq', 'reviews', 'consulting', 'facilitation', 'privacy', 'terms'];
    for (const key of keys) await expect(getPage(key)).resolves.toBeTruthy();
  });

  it('has the four coaching packages with the right booking options', async () => {
    const { packages } = await getPage('coaching');
    expect(packages.map((p) => p.heading)).toEqual([
      'Leadership coaching partnership',
      '90-day leadership transition programme',
      'One-off leadership breakthrough session',
      'Not sure which path is right for you?',
    ]);
    expect(packages.map((p) => p.button.booking)).toEqual(['coaching', 'coaching', 'coaching', 'discovery']);
  });

  it('has no fixed book a call button on consulting and facilitation (they use the Book a call box)', async () => {
    expect('button' in (await getPage('consulting'))).toBe(false);
    expect('button' in (await getPage('facilitation'))).toBe(false);
  });

  it('has all seven fabrics, each with a tile image', async () => {
    for (const n of ['01', '02', '03', '04', '05', '06', '07']) {
      const fabric = await getFabric(`fabric-${n}`);
      expect(resolveImage(fabric.tile, `fabrics/fabric-${n}.yaml`).width).toBeGreaterThan(0);
    }
  });
});

import { getFaqs } from '../../src/lib/content';
describe('FAQs', () => {
  it('has the four FAQs, shown on the FAQ page in order', async () => {
    const faqs = await getFaqs();
    expect(faqs).toHaveLength(4);
    const page = await getPage('faq');
    expect(page.questions.map((slug) => faqs.find((f) => f.slug === slug)?.question)).toEqual([
      'What are the benefits of leadership coaching for NGO managers?',
      'How much does executive coaching cost and is it worth the investment?',
      'How do I choose the right coach for humanitarian work?',
      'How do I book a leadership discovery call?',
    ]);
  });
});
