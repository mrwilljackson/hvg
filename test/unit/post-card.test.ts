import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import PostCard from '../../src/components/PostCard.astro';
import type { Post } from '../../src/lib/posts';

const post = (credit?: string, withCover = true): Post => ({
  id: 'post-1',
  slug: 'malawi',
  data: {
    title: 'Back in Malawi',
    date: new Date('2026-05-01T00:00:00Z'),
    summary: 'Notes from the field',
    cover: withCover
      ? { image: { asset: { _ref: 'image-4c06c230e4d03eb0d339bcd7242007a2cd8013e7-1200x1500-jpg', _type: 'reference' } } as never, alt: 'A market', credit: credit ?? '' }
      : null,
    translationOf: null,
  },
  body: [],
});

const render = async (p: Post) => (await AstroContainer.create()).renderToString(PostCard, { props: { post: p, lang: 'en', eager: false } });

describe('PostCard', () => {
  it('shows the cover credit just under the photo, before the date and title', async () => {
    const html = await render(post('Photo: WFP / Jane Doe'));
    expect(html).toMatch(/<figure class="post-card__photo"[^>]*>\s*<img[^>]*>\s*<figcaption class="photo-credit"[^>]*>Photo: WFP \/ Jane Doe<\/figcaption>\s*<\/figure>[\s\S]*<time[\s\S]*Back in Malawi/);
  });

  it('keeps the plain photo when the cover has no credit', async () => {
    const html = await render(post(''));
    expect(html).toMatch(/<img[^>]+alt="A market"/);
    expect(html).not.toContain('figure');
    expect(html).not.toContain('figcaption');
  });

  it('shows the fabric and no credit for a post with no cover', async () => {
    const html = await render(post(undefined, false));
    expect(html).toContain('post-card__fabric');
    expect(html).not.toContain('figcaption');
  });

  it('links the whole card to the post', async () => {
    expect(await render(post())).toMatch(/<a class="post-card[^"]*"[^>]*href="\/blog\/malawi"/);
  });
});
