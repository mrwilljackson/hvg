import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { distPath, exists, page } from './helpers';
import { ROUTES, pathFor, t, type RouteKey } from '../../src/lib/i18n';

const KEYS = Object.keys(ROUTES) as RouteKey[];
// Pages are built as folders, so their canonical addresses end in a slash
const slash = (p: string) => (p.endsWith('/') ? p : `${p}/`);
const canonical = (html: string) => html.match(/<link rel="canonical" href="https?:\/\/[^/]+([^"]*)"/)?.[1];
const switchHref = (html: string) => {
  const sw = html.match(/<li class="lang-switch[\s\S]*?<\/li>/)?.[0] ?? '';
  return sw.match(/href="([^"]+)"/)?.[1];
};
const hreflang = (html: string, lang: string) =>
  html.match(new RegExp(`<link rel="alternate" hreflang="${lang}" href="https?://[^/]+([^"]*)"`))?.[1];
const builtFile = (path: string) => {
  const clean = path.replace(/\/$/, '');
  return clean === '' ? exists('index.html') : exists(clean.replace(/^\//, ''), 'index.html') || exists(`${clean.replace(/^\//, '')}.html`);
};
const flat = (o: object): string[] => Object.values(o).flatMap((v) => (typeof v === 'object' ? flat(v) : [String(v)]));

describe('every page in both languages', () => {
  for (const key of KEYS) {
    it(`${key}: French page is French and points at its English twin`, () => {
      const fr = page(pathFor(key, 'fr'));
      expect(fr).toMatch(/<html lang="fr"/);
      expect(switchHref(fr)).toBe(pathFor(key, 'en'));
      expect(hreflang(fr, 'en')).toBe(slash(pathFor(key, 'en')));
      expect(hreflang(fr, 'fr')).toBe(slash(pathFor(key, 'fr')));
      expect(hreflang(fr, 'fr'), 'matches the canonical address').toBe(canonical(fr));
      const en = page(pathFor(key, 'en'));
      expect(switchHref(en)).toBe(pathFor(key, 'fr'));
      expect(hreflang(en, 'x-default')).toBe(slash(pathFor(key, 'en')));
      expect(hreflang(en, 'en'), 'matches the canonical address').toBe(canonical(en));
    });
  }

  it('labels the menu, feed and sharing image in French on French pages', () => {
    const fr = page(pathFor('coaching', 'fr'));
    expect(fr).toMatch(/<nav[^>]*aria-label="Menu principal"/);
    expect(fr).toMatch(/<link rel="alternate" type="application\/rss\+xml" title="Blog de Hannah Gibbin"/);
    const alt = fr.match(/<meta property="og:image:alt" content="([^"]*)"/)?.[1];
    const enAlt = page(pathFor('coaching', 'en')).match(/<meta property="og:image:alt" content="([^"]*)"/)?.[1];
    expect(alt).toBeTruthy();
    expect(alt).not.toBe(enAlt);
  });

  it('shows no English fixed wording on French pages', () => {
    const en = flat(t('en')).filter((w) => !flat(t('fr')).includes(w) && w.length > 3);
    for (const key of KEYS) {
      const html = page(pathFor(key, 'fr'));
      const chrome = (html.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '') + (html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '');
      for (const word of en) expect(chrome, `${key}: "${word}"`).not.toContain(word.replace(/'/g, '&#39;'));
    }
  });
});

describe('the language switch', () => {
  it('always points at a page that exists', () => {
    const htmlFiles = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? htmlFiles(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : [],
      );
    for (const file of htmlFiles(distPath())) {
      const target = switchHref(readFileSync(file, 'utf8'));
      if (target) expect(builtFile(target), `${file} → ${target}`).toBe(true);
    }
  });
});

describe('French blog', () => {
  const list = page('/fr/blog');
  const snapshot: { _type: string; language?: string; slug?: { current: string }; date?: string }[] = JSON.parse(
    readFileSync('test/fixtures/content.json', 'utf8'),
  );
  // The snapshot holds published posts only; a post dated in the future is built from its date
  const frPosts = snapshot.filter((d) => d._type === 'post' && d.language === 'fr');
  const shown = (d: (typeof frPosts)[number]) => new Date(String(d.date)).getTime() <= Date.now();

  it('lists only published French posts, and the French feed matches', () => {
    const rss = readFileSync(distPath('fr', 'rss.xml'), 'utf8');
    for (const post of frPosts) {
      const slug = String(post.slug?.current);
      expect(list.includes(`href="/fr/blog/${slug}"`), slug).toBe(shown(post));
      expect(rss.includes(`/fr/blog/${slug}/`), slug).toBe(shown(post));
    }
    expect(frPosts.filter(shown).length).toBeGreaterThan(0);
  });

  it('links each French post to its English twin', () => {
    const slugs = [...list.matchAll(/href="\/fr\/blog\/([^"]+)"/g)].map((m) => m[1]);
    expect(slugs.length).toBeGreaterThan(0);
    for (const slug of slugs) {
      const html = page(`/fr/blog/${slug}`);
      expect(html).toMatch(/<html lang="fr"/);
      const target = switchHref(html)!;
      expect(target === '/blog' || target.startsWith('/blog/')).toBe(true);
      if (target === '/blog') expect(hreflang(html, 'en')).toBeUndefined();
      else expect(hreflang(html, 'en')).toBe(slash(target));
    }
  });
});

describe('page not found', () => {
  it('speaks both languages', () => {
    const html = readFileSync(distPath('404.html'), 'utf8');
    expect(html).toContain(t('en').notFound.title);
    expect(html).toContain(t('fr').notFound.title);
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/fr"');
  });
});

describe('sitemap', () => {
  it('lists French pages with their English alternates', () => {
    const xml = readFileSync(distPath('sitemap-0.xml'), 'utf8');
    const entry = xml.match(/<url><loc>[^<]*\/fr\/accompagnement\/?<\/loc>[\s\S]*?<\/url>/)?.[0] ?? '';
    expect(entry).toMatch(/hreflang="en" href="[^"]*\/coaching\/"/);
    expect(entry).toMatch(/hreflang="fr" href="[^"]*\/fr\/accompagnement\/"/);
  });
});
