import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { publishedPosts } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = publishedPosts(await getCollection('posts'));
  return rss({
    title: 'Hannah Gibbin',
    description: 'Updates and reflections from Hannah Gibbin, coach and mentor for humanitarian leaders.',
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary,
      link: `/blog/${post.id}/`,
    })),
  });
}
