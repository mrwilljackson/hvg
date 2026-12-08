import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { page } from './helpers';

const NAV = ['my story', 'coaching', 'faq', 'reviews', 'consulting', 'facilitation', 'blog', 'book a call'];

function navLinks(html: string) {
  // The menu's links, leaving out the EN | FR language switch
  const nav = (html.match(/<nav[^>]*id="site-nav"[\s\S]*?<\/nav>/)?.[0] ?? '').replace(/<li class="lang-switch[\s\S]*?<\/li>/, '');
  return [...nav.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({ attrs: m[1], text: m[2].replace(/<[^>]+>/g, '').trim() }));
}

describe('site shell', () => {
  const html = page('/');

  it('lists the menu links in the agreed order', () => {
    expect(navLinks(html).map((l) => l.text)).toEqual(NAV);
  });

  it('marks facilitation as the current menu item on its page', () => {
    expect(page('/facilitation')).toMatch(/href="\/facilitation"[^>]*aria-current="page"/);
  });

  it('marks no menu link as current on the home page', () => {
    expect(navLinks(html).some((l) => l.attrs.includes('aria-current'))).toBe(false);
  });

  it('links the wordmark home', () => {
    // Logo first (decorative: the name beside it is the link text), then the name
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>\s*<img[^>]*src="\/favicon\.png"[^>]*alt=""[^>]*>\s*hannah gibbin\s*<\/a>/);
  });

  it('has a sticky header', () => {
    expect(html).toContain('class="site-header');
    const css = readFileSync('src/styles/global.css', 'utf8') + readFileSync('src/components/Header.astro', 'utf8');
    expect(css).toMatch(/\.site-header\s*\{[^}]*position:\s*sticky/);
  });

  it('sets the page fabric as a CSS custom property', () => {
    expect(html).toMatch(/--fabric:\s*url\(/);
  });

  it('links to privacy and terms in the footer', () => {
    const footer = html.match(/<footer[\s\S]*<\/footer>/)?.[0] ?? '';
    expect(footer).toContain('href="/privacy"');
    expect(footer).toContain('href="/terms"');
  });

  it('always links to the legal notice from the footer', () => {
    const footer = html.match(/<footer[\s\S]*<\/footer>/)?.[0] ?? '';
    expect(footer).toMatch(/<a class="site-footer__company"[^>]* href="\/legal-notice"/);
    const fr = page('/fr').match(/<footer[\s\S]*<\/footer>/)?.[0] ?? '';
    expect(fr).toMatch(/<a class="site-footer__company"[^>]* href="\/fr\/mentions-legales"/);
  });
});

describe('book a call boxes', () => {
  // The faded fabric behind the quote panels sits behind the book a call boxes too
  const css = readFileSync('src/styles/content.css', 'utf8');
  const post = readFileSync('src/views/BlogPost.astro', 'utf8');
  it('give the box in text the faded fabric background, like a quote panel', () => {
    expect(css).toMatch(/\.rt-quote::after,\s*\.rt-cta::after\s*\{[^}]*var\(--fabric\)/);
  });
  it('give the box at the end of a post the same background', () => {
    expect(post).toMatch(/\.post__cta::after\s*\{[^}]*var\(--fabric\)/);
  });
});
