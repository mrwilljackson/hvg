import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { distPath, exists, hrefs, page } from './helpers';

const main = (route: string) => page(route).match(/<main[\s\S]*<\/main>/)?.[0] ?? '';

describe('blog', () => {
  it('lists the published sample post only', () => {
    const m = main('/blog');
    expect(m).toContain('Welcome to my blog');
    expect(m).not.toContain('Draft example post');
    expect(hrefs(m)).toContain('/blog/welcome-to-my-blog');
  });

  it('does not build a page for the draft', () => {
    expect(exists('blog', 'draft-example-post')).toBe(false);
  });

  it('keeps the draft out of the RSS feed and sitemap', () => {
    const rss = readFileSync(distPath('rss.xml'), 'utf8');
    const sitemap = readFileSync(distPath('sitemap-0.xml'), 'utf8');
    expect(rss).toContain('welcome-to-my-blog');
    expect(rss).not.toContain('draft-example-post');
    expect(sitemap).not.toContain('draft-example-post');
  });

  it('shows the post with an optimised inline image and a book a call link', () => {
    const m = main('/blog/welcome-to-my-blog');
    const article = m.match(/<div class="post__body[\s\S]*?<aside class="post__cta/)?.[0] ?? '';
    expect(article).toMatch(/<img[^>]+src="\/_astro\//);
    expect(hrefs(m).some((h) => h.startsWith('/book-a-call'))).toBe(true);
  });

  it('marks blog as the current menu item', () => {
    expect(page('/blog')).toMatch(/href="\/blog"[^>]*aria-current="page"/);
  });
});

describe('insert blocks in blog posts', () => {
  const m = main('/blog/welcome-to-my-blog');
  it('draws the quote block from the chosen testimonial', () => {
    expect(m).toMatch(/class="rt-quote[^"]*"[\s\S]*?It felt like exhaling\./);
  });
  it('draws the book a call box with its preselected option', () => {
    expect(m).toMatch(/class="rt-cta[^"]*"[\s\S]*?href="\/book-a-call\?type=discovery"/);
  });
  it('draws the FAQ block with its question and answer', () => {
    expect(m).toMatch(/class="rt-faq[^"]*"[\s\S]*?How do I book a leadership discovery call\?[\s\S]*?complimentary discovery call/);
  });
});
