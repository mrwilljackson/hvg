import type { PortableTextBlock } from '@portabletext/types';
import type { SanityImage } from './content-types';
import type { Lang } from './i18n';
import { loadContent, type ContentStore } from './sanity';

export type Post = {
  /** The Sanity document id, which error messages name */
  id: string;
  slug: string;
  data: {
    title: string;
    date: Date;
    summary: string;
    cover: { image: SanityImage; alt: string; credit: string } | null;
    /** The slug of the English post this one translates (French posts only). */
    translationOf: string | null;
  };
  body: PortableTextBlock[];
};

type PostLike = { data: { date: Date } };

/**
 * Posts visible on the site: not dated in the future, newest first. Drafts are
 * never fetched (the published perspective leaves them out). The site is
 * static, so a future-dated post appears at the next build after its date.
 */
export function publishedPosts<T extends PostLike>(posts: T[], now: Date = new Date()): T[] {
  return posts.filter((p) => p.data.date.getTime() <= now.getTime()).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** The published posts of one language, newest first. */
export async function getPosts(lang: Lang, now: Date = new Date(), given?: ContentStore): Promise<Post[]> {
  const store = given ?? (await loadContent());
  const posts = store.ofType('post', lang).map((d): Post => {
    const twin = d.translationOf?._ref ? store.byId.get(d.translationOf._ref) : undefined;
    return {
      id: d._id,
      slug: String(d.slug?.current ?? ''),
      data: {
        title: String(d.title ?? ''),
        date: new Date(d.date),
        summary: String(d.summary ?? ''),
        cover: d.cover?.image?.asset?._ref ? { image: d.cover.image, alt: String(d.cover.alt ?? ''), credit: String(d.cover.credit ?? '').trim() } : null,
        translationOf: twin?.slug?.current ?? null,
      },
      body: d.content ?? [],
    };
  });
  return publishedPosts(posts, now);
}

export function formatDate(date: Date, lang: Lang = 'en'): string {
  return date.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
