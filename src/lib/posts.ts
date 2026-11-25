import type { Lang } from './i18n';

type PostLike = { data: { date: Date; draft: boolean } };

/**
 * Posts visible on the site: not drafts, not dated in the future, newest first.
 * The site is static, so a future-dated post appears at the next build after its date.
 */
export function publishedPosts<T extends PostLike>(posts: T[], now: Date = new Date()): T[] {
  return posts
    .filter((p) => !p.data.draft && p.data.date.getTime() <= now.getTime())
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function formatDate(date: Date, lang: Lang = 'en'): string {
  return date.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
