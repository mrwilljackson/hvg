import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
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

// Checks every block Hannah has put in a published post, whatever the posts contain
describe('insert blocks in blog posts', () => {
  const postsDir = 'src/content/posts';
  const published = readdirSync(postsDir)
    .filter((f) => f.endsWith('.mdoc'))
    .map((f) => ({ slug: f.replace(/\.mdoc$/, ''), src: readFileSync(join(postsDir, f), 'utf8') }))
    .filter((p) => !/^draft: true$/m.test(p.src))
    .filter((p) => exists('blog', p.slug));
  const tags = (src: string, name: string) =>
    [...src.matchAll(new RegExp(`\\{% ${name} ([^%]*)/%\\}`, 'g'))].map((m) => m[1]);
  const attr = (tag: string, key: string) => tag.match(new RegExp(`${key}="([^"]*)"`))?.[1] ?? '';
  const field = (file: string, key: string) =>
    readFileSync(file, 'utf8').match(new RegExp(`^${key}: "?(.*?)"?$`, 'm'))?.[1] ?? '';

  it('builds at least one published post to check', () => {
    expect(published.length).toBeGreaterThan(0);
  });

  for (const post of published) {
    const m = main(`/blog/${post.slug}`);
    for (const tag of tags(post.src, 'quote')) {
      const name = field(`src/content/testimonials/${attr(tag, 'testimonial')}.yaml`, 'name');
      it(`${post.slug}: draws the quote block from ${name}`, () => {
        expect(m).toMatch(new RegExp(`class="rt-quote[^"]*"[\\s\\S]*?rt-quote__cite">${name}`));
      });
    }
    for (const tag of tags(post.src, 'bookCall')) {
      const booking = attr(tag, 'booking');
      const href = booking && booking !== 'none' ? `/book-a-call?type=${booking}` : '/book-a-call';
      it(`${post.slug}: draws the book a call box linking to ${href}`, () => {
        expect(m).toContain('class="rt-cta');
        expect(hrefs(m)).toContain(href);
      });
    }
    for (const tag of tags(post.src, 'faq')) {
      const question = field(`src/content/faqs/${attr(tag, 'faq')}.yaml`, 'question');
      it(`${post.slug}: draws the FAQ block "${question}"`, () => {
        expect(m).toMatch(/class="rt-faq[^"]*"/);
        expect(m).toContain(question.replace(/'/g, '&#39;'));
      });
    }
  }
});
