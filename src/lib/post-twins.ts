import { pathFor, postPath, type Lang } from './i18n';
import { publishedPosts } from './posts';

type Post = { id: string; data: { date: Date; draft: boolean; translationOf?: string | null } };

/**
 * The address of a post's published twin in the other language, or null.
 * A French post names its English twin (translationOf); an English post's twin
 * is the French post that names it. Drafts and future-dated twins don't count.
 */
export function twinOf(post: Post, lang: Lang, en: Post[], fr: Post[], now: Date = new Date()): string | null {
  if (lang === 'en') {
    const twin = publishedPosts(fr, now).find((p) => p.data.translationOf === post.id);
    return twin ? postPath(twin.id, 'fr') : null;
  }
  const twin = publishedPosts(en, now).find((p) => p.id === post.data.translationOf);
  return twin ? postPath(twin.id, 'en') : null;
}

/** Where the language switch goes from a post: its twin, else the other language's blog. */
export const switchTarget = (twin: string | null, lang: Lang) => twin ?? pathFor('blog', lang === 'en' ? 'fr' : 'en');
