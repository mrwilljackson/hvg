import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from './posts';
import { postPath, t, type Lang } from './i18n';

/** The blog feed in one language. */
export async function blogFeed(context: APIContext, lang: Lang) {
  const posts = await getPosts(lang);
  return rss({
    title: 'Hannah Gibbin',
    description: t(lang).rssDescription,
    site: context.site!,
    customData: `<language>${lang === 'fr' ? 'fr' : 'en-gb'}</language>`,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary,
      link: `${postPath(post.slug, lang)}/`,
    })),
  });
}
