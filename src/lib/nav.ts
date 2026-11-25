import { pathFor, type Lang, type RouteKey } from './i18n';

/**
 * Main menu. Fixed by the design; not editable content.
 * The French labels are kept short ("parcours", "rendez-vous") so the French menu
 * fits on one line in the 960px header.
 */
export const NAV = [
  { key: 'story', route: 'story', labels: { en: 'my story', fr: 'parcours' } },
  { key: 'coaching', route: 'coaching', labels: { en: 'coaching', fr: 'accompagnement' } },
  { key: 'faq', route: 'faq', labels: { en: 'faq', fr: 'faq' } },
  { key: 'reviews', route: 'reviews', labels: { en: 'reviews', fr: 'témoignages' } },
  { key: 'consulting', route: 'consulting', labels: { en: 'consulting', fr: 'conseil' } },
  { key: 'facilitation', route: 'facilitation', labels: { en: 'facilitation', fr: 'facilitation' } },
  { key: 'blog', route: 'blog', labels: { en: 'blog', fr: 'blog' } },
  { key: 'book-a-call', route: 'bookACall', labels: { en: 'book a call', fr: 'rendez-vous' } },
] as const satisfies readonly { key: string; route: RouteKey; labels: Record<Lang, string> }[];

export type NavKey = (typeof NAV)[number]['key'];

/** The menu in one language: label and address for each item. */
export const navItems = (lang: Lang) =>
  NAV.map((item) => ({ key: item.key as NavKey, label: item.labels[lang], href: pathFor(item.route, lang) }));
