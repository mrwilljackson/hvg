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

  it('ends the blog page with the book a call box, after the posts', () => {
    const m = main('/blog');
    const afterPosts = m.slice(m.lastIndexOf('class="post-card'));
    expect(afterPosts).toMatch(/<aside class="rt-cta[\s\S]*Interested to journey together\?[\s\S]*have a conversation[\s\S]*href="\/book-a-call\?type=discovery"/);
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
    expect(article).toMatch(/<img[^>]+src="https:\/\/cdn\.sanity\.io\/images\/[^"]+auto=format/);
    expect(hrefs(m).some((h) => h.startsWith('/book-a-call'))).toBe(true);
  });

  it('marks blog as the current menu item', () => {
    expect(page('/blog')).toMatch(/href="\/blog"[^>]*aria-current="page"/);
  });
});

// Checks every block Hannah has put in a published post, whatever the posts contain.
// Expectations come from the committed snapshot of the Sanity content.
type Doc = { _id: string; _type: string; language?: string; slug?: { current: string }; [k: string]: any };
const snapshot: Doc[] = JSON.parse(readFileSync('test/fixtures/content.json', 'utf8'));
const byId = new Map(snapshot.map((d) => [d._id, d]));

describe('insert blocks in blog posts', () => {
  const published = snapshot
    .filter((d) => d._type === 'post' && d.language === 'en')
    .map((d) => ({ slug: String(d.slug?.current), blocks: (d.content ?? []) as Doc[] }))
    .filter((p) => exists('blog', p.slug));
  const ofType = (blocks: Doc[], type: string) => blocks.filter((b) => b._type === type);

  it('builds at least one published post to check', () => {
    expect(published.length).toBeGreaterThan(0);
  });

  for (const post of published) {
    const m = main(`/blog/${post.slug}`);
    for (const block of ofType(post.blocks, 'quoteBlock')) {
      const name = String(byId.get(block.testimonial._ref)?.name ?? '');
      it(`${post.slug}: draws the quote block from ${name}`, () => {
        expect(name).not.toBe('');
        expect(m).toMatch(new RegExp(`class="rt-quote[^"]*"[\\s\\S]*?rt-quote__cite">${name}`));
      });
    }
    for (const block of ofType(post.blocks, 'bookCallBlock')) {
      const booking = String(block.booking ?? 'none');
      const href = booking !== 'none' ? `/book-a-call?type=${booking}` : '/book-a-call';
      it(`${post.slug}: draws the book a call box linking to ${href}`, () => {
        expect(m).toContain('class="rt-cta');
        expect(hrefs(m)).toContain(href);
      });
    }
    for (const block of ofType(post.blocks, 'faqBlock')) {
      const question = String(byId.get(block.faq._ref)?.question ?? '');
      it(`${post.slug}: draws the FAQ block "${question}"`, () => {
        expect(question).not.toBe('');
        expect(m).toMatch(/class="rt-faq[^"]*"/);
        expect(m).toContain(question.replace(/'/g, '&#39;'));
      });
    }
  }
});
