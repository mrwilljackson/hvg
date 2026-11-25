import { createReader } from '@keystatic/core/reader';
import type { Entry } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';
import { BOOKING_OPTIONS, type BookingOption } from './booking';
import type { Lang } from './i18n';

const reader = createReader(process.cwd(), keystaticConfig);

type Singletons = (typeof keystaticConfig)['singletons'];
type Collections = (typeof keystaticConfig)['collections'];

/** English page keys; French pages are the same keys with "Fr" added in Keystatic. */
export type PageKey = Exclude<keyof Singletons, 'settings' | 'settingsFr' | `${string}Fr`>;
export type PageData = { [K in PageKey]: Entry<Singletons[K]> };
export type Settings = Entry<Singletons['settings']>;
export type Testimonial = Entry<Collections['testimonials']> & { slug: string; translated?: boolean };
export type Fabric = Entry<Collections['fabrics']> & { slug: string };
export type Faq = Entry<Collections['faqs']> & { slug: string };

const PAGE_FILES: Record<PageKey, string> = {
  home: 'home',
  coaching: 'coaching',
  bookACall: 'book-a-call',
  story: 'story',
  faq: 'faq',
  reviews: 'reviews',
  consulting: 'consulting',
  facilitation: 'facilitation',
  privacy: 'privacy',
  terms: 'terms',
};

export const pageSource = (key: PageKey, lang: Lang = 'en') => `${lang === 'fr' ? 'fr/' : ''}pages/${PAGE_FILES[key]}.yaml`;

const fr = <K extends string>(key: K, lang: Lang) => (lang === 'fr' ? `${key}Fr` : key) as K;

export async function getSettings(): Promise<Settings> {
  const settings = await reader.singletons.settings.read();
  if (!settings) throw new Error('Missing content: src/content/settings.yaml');
  return settings;
}

/** A page's content. A French page has the same fields as its English twin. */
export async function getPage<K extends PageKey>(key: K, lang: Lang = 'en'): Promise<PageData[K]> {
  const data = await reader.singletons[fr(key, lang)].read();
  if (!data) throw new Error(`Missing content: src/content/${pageSource(key, lang)}`);
  return data as unknown as PageData[K];
}

export type BookingLink = { url: string | null; fallback: boolean };
type Links = Partial<Record<BookingOption, string | null | undefined>>;

/**
 * The Calendly link for each booking option. French uses its own link where
 * Hannah has set one, else the English link marked as a fallback (the booking
 * box then says the calendar is in English).
 */
export function mergeCalendly(en: Links, frLinks: Links | null): Record<BookingOption, BookingLink> {
  const out = {} as Record<BookingOption, BookingLink>;
  for (const option of BOOKING_OPTIONS) {
    const english = en[option]?.trim() || null;
    if (!frLinks) {
      out[option] = { url: english, fallback: false };
      continue;
    }
    const french = frLinks[option]?.trim() || null;
    out[option] = french ? { url: french, fallback: false } : { url: english, fallback: english !== null };
  }
  return out;
}

/** The settings that are words, in one language, plus that language's booking links. */
export async function getTextSettings(lang: Lang = 'en') {
  const settings = await getSettings();
  if (lang === 'en') {
    const { bookingFallback, footer, seo, blogCta } = settings;
    return { bookingFallback, footer, seo, blogCta, ogImageAlt: settings.ogImage.alt, calendly: mergeCalendly(settings.calendly, null) };
  }
  const french = await reader.singletons.settingsFr.read();
  if (!french) throw new Error('Missing content: src/content/fr/settings.yaml');
  const { bookingFallback, footer, seo, blogCta } = french;
  return {
    bookingFallback,
    footer,
    seo,
    blogCta,
    ogImageAlt: french.ogImageAlt || settings.ogImage.alt,
    calendly: mergeCalendly(settings.calendly, french.calendly),
  };
}

export async function getTestimonials(lang: Lang = 'en'): Promise<Testimonial[]> {
  const all = (await reader.collections[fr('testimonials', lang)].all()) as { slug: string; entry: Testimonial }[];
  return all
    .map(({ slug, entry }) => ({ ...entry, slug }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function getFabric(slug?: string | null): Promise<Fabric> {
  const wanted = slug || (await getSettings()).defaultFabric;
  if (!wanted) throw new Error('No fabric chosen and no default fabric set in Site settings.');
  const fabric = await reader.collections.fabrics.read(wanted);
  if (!fabric) throw new Error(`Missing fabric "${wanted}" (src/content/fabrics/${wanted}.yaml)`);
  return { ...fabric, slug: wanted };
}

export async function getFaqs(lang: Lang = 'en'): Promise<Faq[]> {
  const all = (await reader.collections[fr('faqs', lang)].all()) as { slug: string; entry: Faq }[];
  return all.map(({ slug, entry }) => ({ ...entry, slug })).sort((a, b) => a.slug.localeCompare(b.slug));
}
