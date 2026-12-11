/**
 * The site's two languages: addresses, and the fixed wording that isn't content.
 * Wording Hannah edits lives in Keystatic; this file only holds interface text.
 */
export const LANGS = ['en', 'fr'] as const;
export type Lang = (typeof LANGS)[number];

export type RouteKey =
  | 'home'
  | 'story'
  | 'coaching'
  | 'faq'
  | 'reviews'
  | 'consulting'
  | 'facilitation'
  | 'blog'
  | 'bookACall'
  | 'privacy'
  | 'terms'
  | 'legal';

/** Each page's address in each language. English addresses never change. */
export const ROUTES: Record<RouteKey, Record<Lang, string>> = {
  home: { en: '/', fr: '/fr' },
  story: { en: '/story', fr: '/fr/mon-parcours' },
  coaching: { en: '/coaching', fr: '/fr/accompagnement' },
  faq: { en: '/faq', fr: '/fr/faq' },
  reviews: { en: '/reviews', fr: '/fr/temoignages' },
  consulting: { en: '/consulting', fr: '/fr/conseil' },
  facilitation: { en: '/facilitation', fr: '/fr/facilitation' },
  blog: { en: '/blog', fr: '/fr/blog' },
  bookACall: { en: '/book-a-call', fr: '/fr/prendre-rendez-vous' },
  privacy: { en: '/privacy', fr: '/fr/confidentialite' },
  terms: { en: '/terms', fr: '/fr/conditions' },
  legal: { en: '/legal-notice', fr: '/fr/mentions-legales' },
};

export const pathFor = (key: RouteKey, lang: Lang): string => ROUTES[key][lang];
export const postPath = (slug: string, lang: Lang): string => `${pathFor('blog', lang)}/${slug}`;
export const langFromPath = (pathname: string): Lang => (/^\/fr(\/|$)/.test(pathname) ? 'fr' : 'en');
/** A page's canonical address: pages are built as folders, so it ends in a slash (/fr/conseil/). */
export const canonicalPath = (path: string): string => (path.endsWith('/') ? path : `${path}/`);
export const otherLang = (lang: Lang): Lang => (lang === 'en' ? 'fr' : 'en');

const en = {
  skipLink: 'Skip to content',
  menu: 'Menu',
  mainMenu: 'Main',
  rssTitle: 'Hannah Gibbin blog',
  bookACall: 'book a call',
  bookACallButton: 'book a call here',
  blogDescription: 'Updates and reflections from Hannah Gibbin.',
  noPosts: 'New posts are coming soon.',
  allPosts: 'See all blog posts',
  notFound: {
    title: 'Page not found',
    message: "Sorry, that page doesn't exist or has moved.",
    home: 'Go to the home page',
  },
  bookingFailed: { message: "The booking calendar didn't load.", link: 'Open it on Cal.com' },
  englishCalendarNote: 'The calendar below is in English.',
  translatedNote: 'Translated from English',
  rssDescription: 'Updates and reflections from Hannah Gibbin, coach and mentor for humanitarian leaders.',
  footer: { privacy: 'privacy policy', terms: 'terms of use', legal: 'legal notice' },
};

export type Dictionary = typeof en;

const fr: Dictionary = {
  skipLink: 'Aller au contenu',
  menu: 'Menu',
  mainMenu: 'Menu principal',
  rssTitle: 'Blog de Hannah Gibbin',
  bookACall: 'prendre rendez-vous',
  bookACallButton: 'prendre rendez-vous',
  blogDescription: 'Actualités et réflexions de Hannah Gibbin.',
  noPosts: 'De nouveaux articles arrivent bientôt.',
  allPosts: 'Voir tous les articles du blog',
  notFound: {
    title: 'Page introuvable',
    message: "Désolée, cette page n'existe pas ou a été déplacée.",
    home: "Aller à la page d'accueil",
  },
  bookingFailed: { message: "Le calendrier de réservation ne s'est pas chargé.", link: "L'ouvrir sur Cal.com" },
  englishCalendarNote: 'Le calendrier ci-dessous est en anglais.',
  translatedNote: "Traduit de l'anglais",
  rssDescription: 'Actualités et réflexions de Hannah Gibbin, coach et mentor pour les leaders humanitaires.',
  footer: { privacy: 'politique de confidentialité', terms: "conditions d'utilisation", legal: 'mentions légales' },
};

const DICTIONARIES: Record<Lang, Dictionary> = { en, fr };
export const t = (lang: Lang): Dictionary => DICTIONARIES[lang];
