import { BOOKING_OPTIONS, type BookingOption } from './booking';
import type { Lang } from './i18n';
import { loadContent, type ContentStore, type Doc } from './sanity';
import type {
  BodyPage,
  Button,
  Card,
  Fabric,
  Faq,
  PageData,
  PageKey,
  Photo,
  SanityImage,
  Seo,
  Settings,
  Testimonial,
} from './content-types';

export type * from './content-types';

/*
 * Content lives in Sanity (see sanity.ts). Documents leave fields out when
 * nothing is set; this file fills them in the way Keystatic's reader did
 * ('' for text, null for an optional link, role or picture, the select's
 * default for a choice), so pages never meet an undefined.
 */

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const strOrNull = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
const list = <T>(v: unknown, map: (x: any) => T): T[] => (Array.isArray(v) ? v.map(map) : []);

const missing = (id: string) => new Error(`Missing content: ${id}`);

/** Where a reference was written: the document holding it, and the field. */
type RefSource = { doc: Doc; field: string };

/**
 * The slug of the document a reference points at. A reference to a draft (a
 * weak reference Hannah made by picking an unpublished document) names the
 * document and field that hold it, so the failed build says what to fix.
 */
function slugOf(store: ContentStore, ref: { _ref?: string } | null | undefined, from: RefSource): string | null {
  if (!ref?._ref) return null;
  const target = store.byId.get(ref._ref);
  if (!target) {
    const where = from.doc._id === 'settings' ? 'Site settings' : 'the page';
    throw new Error(
      `"${from.doc._id}" (${from.field}) refers to "${ref._ref}", which is not published. Publish it, or remove it from ${where}.`,
    );
  }
  return str(target.slug?.current) || null;
}

const seo = (v: any): Seo => ({ title: str(v?.title), description: str(v?.description) });
const image = (v: any): SanityImage | null => (v?.asset?._ref ? v : null);
const photo = (v: any): Photo | null => (v?.asset?._ref ? { ...v, alt: str(v.alt), credit: str(v.credit).trim() } : null);
const button = (v: any): Button => ({ label: str(v?.label), href: strOrNull(v?.href), booking: v?.booking || 'none' });
const card = (v: any): Card => ({ heading: str(v?.heading), body: str(v?.body), button: button(v?.button) });

type Reader<K extends PageKey> = (doc: Doc, store: ContentStore) => PageData[K];
const common = (d: Doc, store: ContentStore) => ({ seo: seo(d.seo), fabric: slugOf(store, d.fabric, { doc: d, field: 'fabric' }) });
const bodyPage = (d: Doc, store: ContentStore): BodyPage => ({
  ...common(d, store),
  showTestimonial: Boolean(d.showTestimonial),
  heroHeading: str(d.heroHeading),
  body: d.body ?? [],
});

const READERS: { [K in PageKey]: Reader<K> } = {
  home: (d, store) => ({
    ...common(d, store),
    showTestimonial: d.showTestimonial ?? true,
    heroLine1: str(d.heroLine1),
    heroLine2: str(d.heroLine2),
    intro: { photo: photo(d.intro?.photo), lead: str(d.intro?.lead), body: str(d.intro?.body), button: button(d.intro?.button) },
    benefits: { heading: str(d.benefits?.heading), lines: list(d.benefits?.lines, str) },
    cards: list(d.cards, card),
    experience: {
      photo: photo(d.experience?.photo),
      heading: str(d.experience?.heading),
      lead: str(d.experience?.lead),
      body: str(d.experience?.body),
      button: button(d.experience?.button),
    },
    services: list(d.services, card),
  }),
  coaching: (d, store) => ({
    ...common(d, store),
    showTestimonial: d.showTestimonial ?? true,
    heroHeading: str(d.heroHeading),
    intro: { photo: photo(d.intro?.photo), lead: str(d.intro?.lead), body: str(d.intro?.body) },
    packages: list(d.packages, (p) => ({
      heading: str(p.heading),
      subheading: str(p.subheading),
      lead: str(p.lead),
      body: str(p.body),
      price: str(p.price),
      button: button(p.button),
    })),
  }),
  bookACall: (d, store) => ({
    ...common(d, store),
    showTestimonial: d.showTestimonial ?? true,
    heroHeading: str(d.heroHeading),
    boxHeading: str(d.boxHeading),
    optionsHeading: str(d.optionsHeading),
    options: list(d.options, (o) => ({ option: (o.option || 'discovery') as BookingOption, label: str(o.label), sublabel: str(o.sublabel) })),
  }),
  story: bodyPage,
  faq: (d, store) => ({
    ...common(d, store),
    showTestimonial: Boolean(d.showTestimonial),
    heroHeading: str(d.heroHeading),
    intro: d.intro ?? [],
    questions: list(d.questions, (ref) => slugOf(store, ref, { doc: d, field: 'questions' })).filter((s): s is string => s !== null),
  }),
  reviews: (d, store) => ({ ...common(d, store), heroHeading: str(d.heroHeading), intro: str(d.intro) }),
  consulting: bodyPage,
  facilitation: bodyPage,
  privacy: bodyPage,
  terms: bodyPage,
  legal: bodyPage,
};

/** The document id of a page: where its content lives in Sanity. */
export const pageSource = (key: PageKey, lang: Lang = 'en') => `page-${key}-${lang}`;

function settingsDoc(store: ContentStore, id: string): Doc {
  const doc = store.byId.get(id);
  if (!doc) throw missing(id);
  return doc;
}

const bookingLinks = (v: any) => ({
  coaching: strOrNull(v?.coaching),
  discovery: strOrNull(v?.discovery),
  facilitation: strOrNull(v?.facilitation),
  consulting: strOrNull(v?.consulting),
});
const footer = (v: any) => ({
  websiteLabel: str(v?.websiteLabel),
  privacyLabel: str(v?.privacyLabel),
  termsLabel: str(v?.termsLabel),
  companyDetails: str(v?.companyDetails),
});
const blogCta = (v: any) => ({ text: str(v?.text), buttonLabel: str(v?.buttonLabel) });

export async function getSettings(store?: ContentStore): Promise<Settings> {
  store ??= await loadContent();
  const d = settingsDoc(store, 'settings');
  const defaultFabric = slugOf(store, d.defaultFabric, { doc: d, field: 'defaultFabric' });
  return {
    defaultFabric: defaultFabric ?? '',
    booking: bookingLinks(d.booking),
    bookingFallback: str(d.bookingFallback),
    contactEmail: str(d.contactEmail),
    footer: footer(d.footer),
    blogCta: blogCta(d.blogCta),
    seo: seo(d.seo),
    ogImage: photo(d.ogImage),
  };
}

/** A page's content. A French page has the same fields as its English twin. */
export async function getPage<K extends PageKey>(key: K, lang: Lang = 'en', store?: ContentStore): Promise<PageData[K]> {
  store ??= await loadContent();
  const doc = store.byId.get(pageSource(key, lang));
  if (!doc) throw missing(pageSource(key, lang));
  return (READERS[key] as Reader<K>)(doc, store);
}

export type BookingLink = { url: string | null; fallback: boolean };
type Links = Partial<Record<BookingOption, string | null | undefined>>;

/**
 * The Cal.com link for each booking option. French uses its own link where
 * Hannah has set one, else the English link marked as a fallback (the booking
 * box then says the calendar is in English).
 */
export function mergeBookingLinks(en: Links, frLinks: Links | null): Record<BookingOption, BookingLink> {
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
  const store = await loadContent();
  const settings = await getSettings(store);
  if (lang === 'en') {
    const { bookingFallback, footer, seo, blogCta } = settings;
    return { bookingFallback, footer, seo, blogCta, ogImageAlt: settings.ogImage?.alt ?? '', booking: mergeBookingLinks(settings.booking, null) };
  }
  const d = settingsDoc(store, 'settingsFr');
  return {
    bookingFallback: str(d.bookingFallback),
    footer: footer(d.footer),
    seo: seo(d.seo),
    blogCta: blogCta(d.blogCta),
    ogImageAlt: str(d.ogImageAlt) || settings.ogImage?.alt || '',
    booking: mergeBookingLinks(settings.booking, bookingLinks(d.booking)),
  };
}

export async function getTestimonials(lang: Lang = 'en', store?: ContentStore): Promise<Testimonial[]> {
  store ??= await loadContent();
  // The order Hannah drags them into in the Studio; any not yet ranked go last, by file name
  const rank = new Map(store.ofType('testimonial', lang).map((d) => [d._id, typeof d.orderRank === 'string' ? d.orderRank : null]));
  const byRank = (a: Testimonial, b: Testimonial) => {
    const ra = rank.get(a.id) ?? null;
    const rb = rank.get(b.id) ?? null;
    if (ra !== null && rb !== null && ra !== rb) return ra < rb ? -1 : 1;
    if ((ra === null) !== (rb === null)) return ra === null ? 1 : -1;
    return a.slug.localeCompare(b.slug);
  };
  return store
    .ofType('testimonial', lang)
    .map((d): Testimonial => ({
      id: d._id,
      slug: str(d.slug?.current),
      name: str(d.name),
      role: strOrNull(d.role),
      quote: str(d.quote),
      homeFeature: Boolean(d.homeFeature),
      reviewsPage: Boolean(d.reviewsPage),
      // Only French testimonials carry the flag (Keystatic's French schema had it alone)
      ...(lang === 'fr' ? { translated: Boolean(d.translated) } : {}),
    }))
    .sort(byRank);
}

export async function getFabric(slug?: string | null): Promise<Fabric> {
  const store = await loadContent();
  const wanted = slug || (await getSettings(store)).defaultFabric;
  if (!wanted) throw new Error('No fabric chosen and no default fabric set in Site settings.');
  const d = store.ofType('fabric').find((f) => f.slug?.current === wanted);
  if (!d) throw new Error(`Missing fabric "${wanted}"`);
  const tile = image(d.tile);
  if (!tile) throw new Error(`Fabric "${wanted}" has no tile image`);
  return { slug: wanted, name: str(d.name), tile };
}

export async function getFaqs(lang: Lang = 'en', store?: ContentStore): Promise<Faq[]> {
  store ??= await loadContent();
  return store
    .ofType('faq', lang)
    .map((d): Faq => ({ id: d._id, slug: str(d.slug?.current), question: str(d.question), answer: d.answer ?? [] }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}
