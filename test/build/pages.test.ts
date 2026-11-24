import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { distPath, hrefs, page } from './helpers';

const main = (route: string) => page(route).match(/<main[\s\S]*<\/main>/)?.[0] ?? '';

describe('placeholder pages', () => {
  const cases: [string, string][] = [
    ['/facilitation', 'Facilitation'],
    ['/privacy', 'Privacy policy'],
    ['/terms', 'Terms of use'],
  ];
  for (const [route, heading] of cases) {
    it(`${route} shows its heading and "Content TBA"`, () => {
      const m = main(route);
      expect(m).toContain(heading);
      expect(m).toContain('Content TBA');
    });
  }

  it('consulting and facilitation preselect their own booking option', () => {
    expect(hrefs(main('/consulting'))).toContain('/book-a-call?type=consulting');
    expect(hrefs(main('/facilitation'))).toContain('/book-a-call?type=facilitation');
  });
});

describe('reviews page', () => {
  const m = main('/reviews');
  it('lists the quotes ticked for the reviews page', () => {
    expect(m).toContain('It feels like my thoughts become more ordered');
    expect(m).toContain('I did not expect coaching conversations');
  });
  it('does not list quotes that are not ticked for reviews', () => {
    expect(m).not.toContain('I was really surprised by how much clarity');
    expect(m).not.toContain('From the first meeting');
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

describe('FAQ rich text', () => {
  it('renders each question as a heading above its answer', () => {
    const m = main('/faq');
    expect(m).toMatch(/class="rich-text[^"]*"/);
    const questions = [...m.matchAll(/<h2>([^<]+\?)<\/h2>/g)].map((q) => q[1]);
    expect(questions).toHaveLength(4);
    expect(m).toMatch(/<\/h2>\s*<p>Sometimes we just can/);
  });
});
