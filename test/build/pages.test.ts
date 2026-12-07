import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { distPath, hrefs, page } from './helpers';
import { getTestimonials } from '../../src/lib/content';

const main = (route: string) => page(route).match(/<main[\s\S]*<\/main>/)?.[0] ?? '';

describe('placeholder pages', () => {
  const cases: [string, string][] = [];
  for (const [route, heading] of cases) {
    it(`${route} shows its heading and "Content TBA"`, () => {
      const m = main(route);
      expect(m).toContain(heading);
      expect(m).toContain('Content TBA');
    });
  }

  it('consulting and facilitation have no fixed book a call button', () => {
    expect(main('/consulting')).not.toContain('placeholder__action');
    expect(main('/facilitation')).not.toContain('placeholder__action');
  });
});

describe('reviews page', () => {
  // Follows whatever Hannah ticks in Keystatic rather than fixed quotes
  const m = main('/reviews');
  const opening = (quote: string) => quote.trim().split(/\s+/).slice(0, 6).join(' ');
  it('lists every quote ticked for the reviews page', async () => {
    const ticked = (await getTestimonials()).filter((t) => t.reviewsPage);
    expect(ticked.length).toBeGreaterThan(0);
    for (const t of ticked) expect(m).toContain(opening(t.quote));
  });
  it('does not list quotes that are not ticked for reviews', async () => {
    const unticked = (await getTestimonials()).filter((t) => !t.reviewsPage);
    for (const t of unticked) expect(m).not.toContain(opening(t.quote));
  });
});

describe('404 page', () => {
  it('exists and links home', () => {
    const html = readFileSync(distPath('404.html'), 'utf8');
    expect(html.match(/<main[\s\S]*<\/main>/)?.[0]).toContain('href="/"');
  });
});

describe('story page rich text', () => {
  it('renders the body inside the rich text container', () => {
    expect(main('/story')).toMatch(/class="rich-text[^"]*"[^>]*>\s*<article>\s*<(p|h2|h3)>/);
  });
});

describe('story page map', () => {
  it('shows the work map as a crisp SVG straight after the first paragraph', () => {
    const article = main('/story').match(/<article>[\s\S]*?<\/article>/)?.[0] ?? '';
    const firstParagraph = article.match(/<p>(?:(?!<\/p>)[\s\S])*From Bolivia to Ecuador[\s\S]*?<\/p>/)?.[0] ?? '';
    expect(firstParagraph).not.toBe('');
    const after = article.slice(article.indexOf(firstParagraph) + firstParagraph.length);
    expect(after).toMatch(/^\s*<p><img[^>]*src="https:\/\/cdn\.sanity\.io\/images\/[^"]+\.svg"[^>]*alt="Map of [^"]+"/);
  });
});

describe('consulting and facilitation rich text', () => {
  for (const route of ['/consulting', '/facilitation']) {
    it(`${route} renders its body as formatted text`, () => {
      expect(main(route)).toMatch(/class="rich-text[^"]*"[^>]*>\s*<article>\s*<(p|h2|h3)>/);
    });
  }
  it('keeps the consulting paragraphs separate', () => {
    const body = main('/consulting').match(/class="rich-text[\s\S]*?<\/article>/)?.[0] ?? '';
    expect((body.match(/<p>/g) ?? []).length).toBeGreaterThanOrEqual(2);
  });
});

describe('FAQ page', () => {
  const m = main('/faq');
  const questions = [
    'What are the benefits of leadership coaching for NGO managers?',
    'How much does executive coaching cost and is it worth the investment?',
    'How do I choose the right coach for humanitarian work?',
    'How do I book a leadership discovery call?',
  ];
  it('shows each FAQ as a question heading with its answer, in the chosen order', () => {
    expect([...m.matchAll(/<h2 class="faq__question"[^>]*>([^<]+)<\/h2>/g)].map((q) => q[1])).toEqual(questions);
    expect(m).toMatch(/faq__question[^>]*>What are the benefits[\s\S]*?<div class="faq__answer[^>]*>\s*<p>Sometimes we just can/);
  });
  it('tells Google these are FAQs', () => {
    const json = page('/faq').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? '{}';
    const data = JSON.parse(json);
    expect(data['@type']).toBe('FAQPage');
    expect(data.mainEntity.map((q: { name: string }) => q.name)).toEqual(questions);
    expect(data.mainEntity[0].acceptedAnswer.text).toMatch(/^Sometimes we just can/);
  });
});

describe('terms of use', () => {
  const m = main('/terms');
  it('uses the formatted editor, with each section title as a heading', () => {
    const headings = [...m.matchAll(/<h[23]>([^<]+)<\/h[23]>/g)].map((h) => h[1]);
    expect(headings[0]).toBe('About these terms');
    expect(headings).toContain('Governing law');
    expect(headings).toHaveLength(13);
  });
  it('links to the privacy policy', () => {
    expect(m).toMatch(/<a href="\/privacy">Privacy policy<\/a>/);
  });
});

describe('privacy policy', () => {
  const m = main('/privacy');
  it('has the policy sections as headings', () => {
    const headings = [...m.matchAll(/<h[23]>([^<]+)<\/h[23]>/g)].map((h) => h[1]);
    expect(headings[0]).toBe('Who I am');
    expect(headings).toContain('Cookies');
    expect(headings).toContain('Your rights');
  });
  it('links to the terms of use', () => {
    expect(m).toMatch(/<a href="\/terms">Terms of use<\/a>/);
  });
});

describe('legal notice', () => {
  it('has its own page in each language, with its heading', () => {
    expect(main('/legal-notice')).toMatch(/<h1[^>]*>[\s\S]*Legal notice/);
    expect(main('/fr/mentions-legales')).toMatch(/<h1[^>]*>[\s\S]*Mentions légales/);
  });
});
