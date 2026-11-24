import { createReader } from '@keystatic/core/reader';
import type { Entry } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';

const reader = createReader(process.cwd(), keystaticConfig);

type Singletons = (typeof keystaticConfig)['singletons'];
type Collections = (typeof keystaticConfig)['collections'];

export type PageKey = Exclude<keyof Singletons, 'settings'>;
export type PageData = { [K in PageKey]: Entry<Singletons[K]> };
export type Settings = Entry<Singletons['settings']>;
export type Testimonial = Entry<Collections['testimonials']> & { slug: string };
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

export const pageSource = (key: PageKey) => `pages/${PAGE_FILES[key]}.yaml`;

export async function getSettings(): Promise<Settings> {
  const settings = await reader.singletons.settings.read();
  if (!settings) throw new Error('Missing content: src/content/settings.yaml');
  return settings;
}

export async function getPage<K extends PageKey>(key: K): Promise<PageData[K]> {
  const data = await reader.singletons[key].read();
  if (!data) throw new Error(`Missing content: src/content/${pageSource(key)}`);
  return data as PageData[K];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const all = await reader.collections.testimonials.all();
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

export async function getFaqs(): Promise<Faq[]> {
  const all = await reader.collections.faqs.all();
  return all.map(({ slug, entry }) => ({ ...entry, slug })).sort((a, b) => a.slug.localeCompare(b.slug));
}
