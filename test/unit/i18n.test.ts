import { describe, expect, it } from 'vitest';
import { LANGS, ROUTES, langFromPath, otherLang, pathFor, postPath, t, type RouteKey } from '../../src/lib/i18n';
import { navItems } from '../../src/lib/nav';
import { bookingHref } from '../../src/lib/booking';
import { formatDate } from '../../src/lib/posts';

const TODAY: Record<RouteKey, string> = {
  home: '/',
  story: '/story',
  coaching: '/coaching',
  faq: '/faq',
  reviews: '/reviews',
  consulting: '/consulting',
  facilitation: '/facilitation',
  blog: '/blog',
  bookACall: '/book-a-call',
  privacy: '/privacy',
  terms: '/terms',
  legal: '/legal-notice',
};

describe('routes', () => {
  it('keeps every English address as it is today', () => {
    for (const [key, path] of Object.entries(TODAY)) expect(ROUTES[key as RouteKey].en).toBe(path);
  });

  it('puts every French address under /fr, with French names', () => {
    for (const key of Object.keys(TODAY) as RouteKey[]) expect(ROUTES[key].fr).toMatch(/^\/fr(\/|$)/);
    expect(pathFor('home', 'fr')).toBe('/fr');
    expect(pathFor('coaching', 'fr')).toBe('/fr/accompagnement');
    expect(pathFor('story', 'fr')).toBe('/fr/mon-parcours');
    expect(pathFor('reviews', 'fr')).toBe('/fr/temoignages');
    expect(pathFor('consulting', 'fr')).toBe('/fr/conseil');
    expect(pathFor('bookACall', 'fr')).toBe('/fr/prendre-rendez-vous');
    expect(pathFor('privacy', 'fr')).toBe('/fr/confidentialite');
    expect(pathFor('terms', 'fr')).toBe('/fr/conditions');
    expect(pathFor('legal', 'fr')).toBe('/fr/mentions-legales');
  });

  it('builds post addresses per language', () => {
    expect(postPath('hello', 'en')).toBe('/blog/hello');
    expect(postPath('bonjour', 'fr')).toBe('/fr/blog/bonjour');
  });

  it('tells the language from an address', () => {
    expect(langFromPath('/fr')).toBe('fr');
    expect(langFromPath('/fr/conseil')).toBe('fr');
    expect(langFromPath('/fresh')).toBe('en');
    expect(langFromPath('/')).toBe('en');
    expect(otherLang('en')).toBe('fr');
    expect(LANGS).toEqual(['en', 'fr']);
  });
});

describe('fixed wording', () => {
  const flat = (o: object, prefix = ''): [string, string][] =>
    Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? flat(v, `${prefix}${k}.`) : [[`${prefix}${k}`, String(v)]]));

  it('has every phrase in French, and in French words', () => {
    const en = Object.fromEntries(flat(t('en')));
    const fr = Object.fromEntries(flat(t('fr')));
    expect(Object.keys(fr).sort()).toEqual(Object.keys(en).sort());
    for (const [key, value] of Object.entries(fr)) {
      expect(value, key).not.toBe('');
      if (!['menu'].includes(key)) expect(value, key).not.toBe(en[key]);
    }
  });
});

describe('menu, booking links and dates in French', () => {
  it('lists the French menu in order, linking to French pages', () => {
    const items = navItems('fr');
    expect(items.map((i) => i.label)).toEqual([
      'parcours', 'accompagnement', 'faq', 'témoignages', 'conseil', 'facilitation', 'blog', 'rendez-vous',
    ]);
    expect(items.map((i) => i.href)).toEqual([
      '/fr/mon-parcours', '/fr/accompagnement', '/fr/faq', '/fr/temoignages', '/fr/conseil', '/fr/facilitation', '/fr/blog', '/fr/prendre-rendez-vous',
    ]);
  });

  it('keeps the English menu exactly as it is', () => {
    expect(navItems('en').map((i) => [i.label, i.href])).toEqual([
      ['my story', '/story'], ['coaching', '/coaching'], ['faq', '/faq'], ['reviews', '/reviews'],
      ['consulting', '/consulting'], ['facilitation', '/facilitation'], ['blog', '/blog'], ['book a call', '/book-a-call'],
    ]);
  });

  it('links book a call buttons to the French booking page', () => {
    expect(bookingHref('coaching', 'fr')).toBe('/fr/prendre-rendez-vous?type=coaching');
    expect(bookingHref('none', 'fr')).toBe('/fr/prendre-rendez-vous');
    expect(bookingHref('coaching')).toBe('/book-a-call?type=coaching');
  });

  it('writes dates the French way', () => {
    expect(formatDate(new Date('2026-11-25'), 'fr')).toBe('25 novembre 2026');
    expect(formatDate(new Date('2026-11-25'))).toBe('25 November 2026');
  });
});
