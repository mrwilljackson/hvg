import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compareBuilds, normalise } from '../../scripts/sanity/compare-builds';

function dist(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'compare-builds-'));
  for (const [path, html] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), html);
  }
  return root;
}

const page = (img: string, text = 'Hello') => `<html><body><h1>${text}</h1>\n  ${img}\n</body></html>`;

describe('compareBuilds', () => {
  it('counts two pages that differ only in srcset as the same', () => {
    const a = dist({ 'index.html': page('<img src="/a.jpg" srcset="/a-400.jpg 400w, /a-800.jpg 800w" width="800" height="600" alt="A">') });
    const b = dist({ 'index.html': page('<img src="https://cdn.sanity.io/a.jpg?w=800" srcset="https://cdn.sanity.io/a.jpg?w=400 400w" width="1600" height="1200" alt="A">') });
    expect(compareBuilds(a, b)).toEqual({ onlyInA: [], onlyInB: [], differing: [] });
  });

  it('treats image attributes on source elements and the --fabric tile URL the same way', () => {
    const a = dist({ 'en/index.html': '<picture><source srcset="/x.avif 1x" type="image/avif"></picture><div style="--fabric: url(/_astro/fabric.abc.png)"></div>' });
    const b = dist({ 'en/index.html': '<picture><source srcset="https://cdn.sanity.io/x 1x" type="image/avif"></picture><div style="--fabric: url(https://cdn.sanity.io/fabric.png?w=400)"></div>' });
    expect(compareBuilds(a, b).differing).toEqual([]);
  });

  it('reports a change in text, with the file name', () => {
    const a = dist({ 'fr/about/index.html': page('<img src="/a.jpg">', 'Bonjour') });
    const b = dist({ 'fr/about/index.html': page('<img src="/a.jpg">', 'Bonsoir') });
    expect(compareBuilds(a, b).differing).toEqual(['fr/about/index.html']);
  });

  it('still reports an alt text change on an image', () => {
    const a = dist({ 'index.html': '<img src="/a.jpg" alt="Hannah">' });
    const b = dist({ 'index.html': '<img src="/b.jpg" alt="Anna">' });
    expect(compareBuilds(a, b).differing).toEqual(['index.html']);
  });

  it('counts pages that differ only in the og:image URL as the same, but still reports og:image:alt', () => {
    const og = (url: string, alt: string) => `<head><meta property="og:image" content="${url}"><meta property="og:image:alt" content="${alt}"></head>`;
    const a = dist({ 'index.html': og('https://www.hannahgibbin.com/_astro/og.jpg', 'Hannah'), 'fr/index.html': og('/a.jpg', 'Hannah') });
    const b = dist({ 'index.html': og('https://cdn.sanity.io/images/og.jpg?w=1200', 'Hannah'), 'fr/index.html': og('/a.jpg', 'Anna') });
    expect(compareBuilds(a, b).differing).toEqual(['fr/index.html']);
  });

  it('compares the XML files too: feeds and the sitemap', () => {
    const a = dist({ 'rss.xml': '<rss><item><title>Hello</title></item></rss>', 'sitemap-index.xml': '<sitemapindex/>', 'sitemap-0.xml': '<urlset/>' });
    const b = dist({ 'rss.xml': '<rss><item><title>Hullo</title></item></rss>', 'sitemap-index.xml': '<sitemapindex/>', 'fr/rss.xml': '<rss/>' });
    expect(compareBuilds(a, b)).toEqual({ onlyInA: ['sitemap-0.xml'], onlyInB: ['fr/rss.xml'], differing: ['rss.xml'] });
  });

  it('reports a page missing on either side', () => {
    const a = dist({ 'index.html': page(''), 'en/blog/old/index.html': page('') });
    const b = dist({ 'index.html': page(''), 'en/blog/new/index.html': page('') });
    expect(compareBuilds(a, b)).toEqual({ onlyInA: ['en/blog/old/index.html'], onlyInB: ['en/blog/new/index.html'], differing: [] });
  });
});

describe('normalise', () => {
  it('reports a lost space between two marks', () => {
    const a = dist({ 'index.html': '<p><strong>bold</strong> <em>italic</em></p>' });
    const b = dist({ 'index.html': '<p><strong>bold</strong><em>italic</em></p>' });
    expect(compareBuilds(a, b).differing).toEqual(['index.html']);
  });

  it('keeps whitespace between tags', () => {
    expect(normalise('<p>a</p>\n   <p>c</p>')).toBe('<p>a</p>\n   <p>c</p>');
  });

  it('leaves width and height on elements other than img and source', () => {
    expect(normalise('<svg width="10" height="20"></svg>')).toBe('<svg width="10" height="20"></svg>');
  });
});
