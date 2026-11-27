import { pathFor, postPath, type Lang } from './i18n';
import { publishedPosts } from './posts';

type Post = { slug: string; data: { date: Date; translationOf?: string | null } };

/**
 * The address of a post's published twin in the other language, or null.
 * A French post names its English twin (translationOf); an English post's twin
 * is the French post that names it. Future-dated twins don't count.
 */
export function twinOf(post: Post, lang: Lang, en: Post[], fr: Post[], now: Date = new Date()): string | null {
  if (lang === 'en') {
    const twin = publishedPosts(fr, now).find((p) => p.data.translationOf === post.slug);
    return twin ? postPath(twin.slug, 'fr') : null;
  }
  const twin = publishedPosts(en, now).find((p) => p.slug === post.data.translationOf);
  return twin ? postPath(twin.slug, 'en') : null;
}

/** Where the language switch goes from a post: its twin, else the other language's blog. */
export const switchTarget = (twin: string | null, lang: Lang) => twin ?? pathFor('blog', lang === 'en' ? 'fr' : 'en');
