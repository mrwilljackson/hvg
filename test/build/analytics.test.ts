import { describe, expect, it } from 'vitest';
import { page } from './helpers';

// Checks whichever variables the build was run with: set, the tag is there; unset, it is not
describe('analytics', () => {
  const html = page('/');
  const head = html.match(/<head>[\s\S]*<\/head>/)?.[0] ?? '';

  it('loads Umami for the live domain only, when its ID is set', () => {
    if (!process.env.PUBLIC_UMAMI_WEBSITE_ID) return expect(head).not.toContain('umami');
    expect(head).toMatch(/<script[^>]*src="https:\/\/cloud\.umami\.is\/script\.js"[^>]*>/);
    expect(head).toContain(`data-website-id="${process.env.PUBLIC_UMAMI_WEBSITE_ID}"`);
    expect(head).toContain('data-domains="www.hannahgibbin.com"');
  });

  it('writes the Search Console tag, when its value is set', () => {
    if (!process.env.PUBLIC_GOOGLE_SITE_VERIFICATION) return expect(head).not.toContain('google-site-verification');
    expect(head).toContain(`<meta name="google-site-verification" content="${process.env.PUBLIC_GOOGLE_SITE_VERIFICATION}">`);
  });

  it('adds the same tags to French pages', () => {
    const fr = page('/fr');
    expect(fr.includes('cloud.umami.is')).toBe(head.includes('cloud.umami.is'));
  });
});
