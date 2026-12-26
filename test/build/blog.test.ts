import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { distPath, exists, hrefs, page } from './helpers';

const main = (route: string) => page(route).match(/<main[\s\S]*<\/main>/)?.[0] ?? '';

// Expectations come from the committed snapshot of the Sanity content, so they follow
// whatever Hannah has published. The snapshot holds published posts only; a post dated
// in the future is left out of the build until its date.
type Doc = { _id: string; _type: string; language?: string; slug?: { current: string }; [k: string]: any };
const snapshot: Doc[] = JSON.parse(readFileSync('test/fixtures/content.json', 'utf8'));
const byId = new Map(snapshot.map((d) => [d._id, d]));
const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&#34;').replace(/'/g, '&#39;');
const shownPosts = snapshot
  .filter((d) => d._type === 'post' && d.language === 'en' && new Date(String(d.date)).getTime() <= Date.now())
  .map((d) => ({ slug: String(d.slug?.current), title: String(d.title), blocks: (d.content ?? []) as Doc[] }));

describe('blog', () => {
  it('lists every published post, and nothing else', () => {
    const m = main('/blog');
    expect(shownPosts.length).toBeGreaterThan(0);
    for (const post of shownPosts) expect(m, post.slug).toContain(escapeHtml(post.title));
    const listed = hrefs(m).filter((h) => /^\/blog\/[^/?#]+\/?$/.test(h)).map((h) => h.replace(/\/$/, ''));
    expect([...new Set(listed)].sort()).toEqual(shownPosts.map((p) => `/blog/${p.slug}`).sort());
    expect(m).not.toContain('Draft example post');
  });

  it('ends the blog page with the book a call box, after the posts', () => {
    const m = main('/blog');
    const afterPosts = m.slice(m.lastIndexOf('class="post-card'));
    expect(afterPosts).toMatch(/<aside class="rt-cta[\s\S]*Interested to journey together\?[\s\S]*have a conversation[\s\S]*href="\/book-a-call\?type=discovery"/);
  });

  it('does not build a page for the draft', () => {
    expect(exists('blog', 'draft-example-post')).toBe(false);
  });

  it('puts every published post in the RSS feed, and keeps the draft out of the feed and sitemap', () => {
    const rss = readFileSync(distPath('rss.xml'), 'utf8');
    const sitemap = readFileSync(distPath('sitemap-0.xml'), 'utf8');
    for (const post of shownPosts) expect(rss, post.slug).toContain(`/blog/${post.slug}/`);
    expect(rss).not.toContain('draft-example-post');
    expect(sitemap).not.toContain('draft-example-post');
  });

  it('shows each post with a book a call link, and optimises any inline images', () => {
    for (const post of shownPosts) {
      const m = main(`/blog/${post.slug}`);
      expect(hrefs(m).some((h) => h.startsWith('/book-a-call')), post.slug).toBe(true);
      const images = post.blocks.filter((b) => b._type === 'image').length;
      const article = m.match(/<div class="post__body[\s\S]*?<aside class="post__cta/)?.[0] ?? '';
      const optimised = article.match(/<img[^>]+src="https:\/\/cdn\.sanity\.io\/images\/[^"]+auto=format/g) ?? [];
      expect(optimised.length, post.slug).toBeGreaterThanOrEqual(images);
    }
  });

  it('marks blog as the current menu item', () => {
    expect(page('/blog')).toMatch(/href="\/blog"[^>]*aria-current="page"/);
  });
});

// Checks every block Hannah has put in a published post, whatever the posts contain.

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
