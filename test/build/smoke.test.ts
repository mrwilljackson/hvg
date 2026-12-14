import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { distPath, exists, page } from './helpers';

describe('static build', () => {
  it('builds the home page with an English html element', () => {
    expect(page('/')).toContain('<html lang="en"');
  });
  it('does not ship the Keystatic admin', () => {
    expect(exists('keystatic')).toBe(false);
  });
});

describe('robots.txt', () => {
  it('allows every page and points search engines to the sitemap', () => {
    expect(exists('robots.txt')).toBe(true);
    const robots = readFileSync(distPath('robots.txt'), 'utf8');
    expect(robots).toMatch(/^User-agent: \*$/m);
    expect(robots).toMatch(/^Allow: \/$/m);
    expect(robots).not.toMatch(/^Disallow: \S/m);
    expect(robots).toMatch(/^Sitemap: https:\/\/www\.hannahgibbin\.com\/sitemap-index\.xml$/m);
    expect(exists('sitemap-index.xml')).toBe(true);
  });
});
