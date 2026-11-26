import path from 'node:path';
import { PAGE_TYPES, type PageKey } from '../../studio/schemas/pages';
import { toPortableText } from './markdoc-to-pt';

/*
 * Keystatic content to Sanity documents, with no network and no filesystem of
 * its own: the CLI reads Keystatic into a KeystaticContent and passes an
 * uploader, tests pass fakes. Every field keeps its Keystatic name; the
 * differences (language, slug, translationOf, hotspot, no `draft`) are the ones
 * test/unit/schema-parity.test.ts writes down.
 */

export type Lang = 'en' | 'fr';
export type Entries = { slug: string; entry: any }[];

/** What the CLI reads from Keystatic. Markdoc fields are already resolved to `{ node }`. */
export interface KeystaticContent {
  pages: Record<Lang, Record<PageKey, any>>;
  settings: any;
  settingsFr: any;
  faqs: Record<Lang, Entries>;
  testimonials: Record<Lang, Entries>;
  /** Post `content` is `{ node }`; `draft: true` posts become Sanity drafts. */
  posts: Record<Lang, Entries>;
  fabrics: Entries;
}

export type SanityDocument = { _id: string; _type: string; [field: string]: unknown };
export type Upload = (projectRelativePath: string) => Promise<string>;

const LANGS: Lang[] = ['en', 'fr'];

const HOTSPOTS: Record<string, { x: number; y: number }> = {
  center: { x: 0.5, y: 0.5 },
  top: { x: 0.5, y: 0 },
  bottom: { x: 0.5, y: 1 },
  left: { x: 0, y: 0.5 },
  right: { x: 1, y: 0.5 },
};

/** Keystatic saved page and settings photos as "/src/assets/…", from the project root. */
const fromRoot = (p: string) => path.posix.normalize(p.replace(/^\/+/, ''));
/** Post photos are relative to the post's own folder. */
const postDir = (lang: Lang) => (lang === 'fr' ? 'src/content/fr/posts' : 'src/content/posts');
const fromPostDir = (lang: Lang) => (p: string) =>
  p.startsWith('/') ? fromRoot(p) : path.posix.join(postDir(lang), p);

const ref = (id: string) => ({ _type: 'reference', _ref: id });
const isMarkdoc = (v: any) => v && typeof v === 'object' && v.node?.type === 'document';
const isPhoto = (v: any) => v && typeof v === 'object' && 'image' in v && 'focus' in v;

export async function buildDocuments(read: KeystaticContent, upload: Upload): Promise<SanityDocument[]> {
  // Each distinct path is uploaded once per build, however many documents use it.
  const uploads = new Map<string, Promise<string>>();
  const assetOf = (p: string) => {
    if (!uploads.has(p)) uploads.set(p, upload(p));
    return uploads.get(p)!;
  };
  // markdoc-to-pt is synchronous, so every image it will ask for is uploaded first.
  const assets = new Map<string, string>();

  const slugs = (kind: 'faqs' | 'testimonials', lang: Lang) => new Set(read[kind][lang].map((e) => e.slug));
  const known = { faqs: { en: slugs('faqs', 'en'), fr: slugs('faqs', 'fr') }, testimonials: { en: slugs('testimonials', 'en'), fr: slugs('testimonials', 'fr') } };

  const imagePaths = (node: any, resolve: (p: string) => string, out: Set<string>) => {
    if (node?.type === 'image' && typeof node.attributes?.src === 'string') out.add(resolve(node.attributes.src));
    for (const c of node?.children ?? []) imagePaths(c, resolve, out);
  };

  async function richText(field: any, label: string, lang: Lang, resolve: (p: string) => string) {
    const wanted = new Set<string>();
    imagePaths(field.node, resolve, wanted);
    for (const p of wanted) assets.set(p, await assetOf(p));
    const lookup = (kind: 'faqs' | 'testimonials', prefix: string) => (slug: string) => {
      if (typeof slug !== 'string' || !known[kind][lang].has(slug)) {
        throw new Error(`${label}: ${kind === 'faqs' ? 'FAQ' : 'testimonial'} "${slug}" is not in the ${lang} content`);
      }
      return `${prefix}-${lang}-${slug}`;
    };
    return toPortableText(field.node, {
      image: (p) => {
        const id = assets.get(resolve(p));
        if (!id) throw new Error(`${label}: image "${p}" was not uploaded`);
        return id;
      },
      testimonial: lookup('testimonials', 'testimonial'),
      faq: lookup('faqs', 'faq'),
    });
  }

  async function photo(v: any, resolve: (p: string) => string) {
    if (!v.image) return undefined;
    const hotspot = HOTSPOTS[v.focus] ?? HOTSPOTS.center;
    return {
      _type: 'image',
      asset: ref(await assetOf(resolve(v.image))),
      alt: v.alt,
      hotspot: { _type: 'sanity.imageHotspot', ...hotspot, width: 1, height: 1 },
    };
  }

  /**
   * Walks one entry. By shape: a photo ({image, alt, focus}) becomes an image,
   * a Markdoc field becomes Portable Text, a list of objects gets stable
   * `_key`s, and null (Keystatic's empty relationship or URL) is left out.
   */
  async function convert(value: any, label: string, lang: Lang, key: string): Promise<any> {
    if (value === null || value === undefined) return undefined;
    if (isMarkdoc(value)) return richText(value, `${label}.${key}`, lang, fromRoot);
    if (isPhoto(value)) return photo(value, fromRoot);
    if (Array.isArray(value)) {
      const items: any[] = [];
      for (const [i, item] of value.entries()) {
        const out = await convert(item, label, lang, `${key}[${i}]`);
        items.push(out && typeof out === 'object' && !Array.isArray(out) ? { _key: `item-${i}`, ...out } : out);
      }
      return items;
    }
    if (typeof value === 'object') {
      const out: Record<string, any> = {};
      for (const [k, v] of Object.entries(value)) {
        const c = await convert(v, label, lang, k);
        if (c !== undefined) out[k] = c;
      }
      return out;
    }
    return value;
  }

  const body = async (entry: any, label: string, lang: Lang, skip: string[] = []) => {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(entry)) {
      if (skip.includes(k)) continue;
      const c = await convert(v, label, lang, k);
      if (c !== undefined) out[k] = c;
    }
    return out;
  };

  const englishPosts = new Map(read.posts.en.map((p) => [p.slug, { draft: Boolean(p.entry.draft) }]));
  const docs: SanityDocument[] = [];

  for (const lang of LANGS) {
    for (const [key, type] of Object.entries(PAGE_TYPES)) {
      const entry = read.pages[lang][key as PageKey];
      const id = `page-${key}-${lang}`;
      const fields = await body(entry, id, lang, ['fabric', 'questions']);
      if (entry.fabric) fields.fabric = ref(`fabric-${entry.fabric}`);
      if (key === 'faq') {
        fields.questions = (entry.questions ?? []).map((slug: string, i: number) => {
          if (!known.faqs[lang].has(slug)) throw new Error(`${id}: FAQ "${slug}" is not in the ${lang} content`);
          return { ...ref(`faq-${lang}-${slug}`), _key: `item-${i}` };
        });
      }
      docs.push({ _id: id, _type: type, language: lang, ...fields });
    }
  }

  const settings = await body(read.settings, 'settings', 'en', ['defaultFabric']);
  docs.push({ _id: 'settings', _type: 'settings', defaultFabric: ref(`fabric-${read.settings.defaultFabric}`), ...settings });
  docs.push({ _id: 'settingsFr', _type: 'settingsFr', ...(await body(read.settingsFr, 'settingsFr', 'fr')) });

  for (const lang of LANGS) {
    for (const { slug, entry } of read.faqs[lang]) {
      const id = `faq-${lang}-${slug}`;
      docs.push({ _id: id, _type: 'faq', language: lang, slug: { _type: 'slug', current: slug }, ...(await body(entry, id, lang)) });
    }
    for (const { slug, entry } of read.testimonials[lang]) {
      const id = `testimonial-${lang}-${slug}`;
      docs.push({ _id: id, _type: 'testimonial', language: lang, slug: { _type: 'slug', current: slug }, ...(await body(entry, id, lang)) });
    }
    for (const { slug, entry } of read.posts[lang]) {
      const id = `post-${lang}-${slug}`;
      const fields: Record<string, any> = {};
      for (const [k, v] of Object.entries<any>(entry)) {
        if (k === 'draft' || k === 'translationOf' || v === null || v === undefined) continue;
        if (k === 'cover') {
          const cover: Record<string, any> = {};
          // A post cover is a plain image field: its asset, and its description beside it.
          if (v.image) cover.image = { _type: 'image', asset: ref(await assetOf(fromPostDir(lang)(v.image))) };
          if (v.alt) cover.alt = v.alt;
          if (Object.keys(cover).length) fields.cover = cover;
        } else if (isMarkdoc(v)) {
          fields[k] = await richText(v, `${id}.${k}`, lang, fromPostDir(lang));
        } else {
          fields[k] = v;
        }
      }
      if (entry.translationOf) {
        const twin = englishPosts.get(entry.translationOf);
        if (!twin) throw new Error(`${id}: translationOf "${entry.translationOf}" is not an English post`);
        // A draft-only twin has no published document yet, so the reference cannot be strong.
        fields.translationOf = twin.draft
          ? { ...ref(`post-en-${entry.translationOf}`), _weak: true, _strengthenOnPublish: { type: 'post' } }
          : ref(`post-en-${entry.translationOf}`);
      }
      docs.push({
        _id: entry.draft ? `drafts.${id}` : id,
        _type: 'post',
        language: lang,
        slug: { _type: 'slug', current: slug },
        ...fields,
      });
    }
  }

  for (const { slug, entry } of read.fabrics) {
    docs.push({
      _id: `fabric-${slug}`,
      _type: 'fabric',
      name: entry.name,
      slug: { _type: 'slug', current: slug },
      tile: { _type: 'image', asset: ref(await assetOf(fromRoot(entry.tile))) },
    });
  }

  return docs;
}
