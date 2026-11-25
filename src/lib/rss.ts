import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { publishedPosts } from './posts';
import { postPath, t, type Lang } from './i18n';

/** The blog feed in one language. */
export async function blogFeed(context: APIContext, lang: Lang) {
  const posts = publishedPosts(await getCollection(lang === 'fr' ? 'postsFr' : 'posts'));
  return rss({
    title: 'Hannah Gibbin',
    description: t(lang).rssDescription,
    site: context.site!,
    customData: `<language>${lang === 'fr' ? 'fr' : 'en-gb'}</language>`,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary,
      link: `${postPath(post.id, lang)}/`,
    })),
  });
}
