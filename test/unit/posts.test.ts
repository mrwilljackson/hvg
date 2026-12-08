import { describe, expect, it } from 'vitest';
import { formatDate, getPosts, publishedPosts } from '../../src/lib/posts';

const post = (slug: string, date: string) => ({ slug, data: { date: new Date(date) } });
const NOW = new Date('2026-11-24T12:00:00Z');

describe('publishedPosts', () => {
  const posts = [post('old', '2026-01-10'), post('new', '2026-11-20'), post('future', '2026-12-25')];

  it('leaves out posts dated in the future', () => {
    expect(publishedPosts(posts, NOW).map((p) => p.slug)).not.toContain('future');
  });

  it('lists newest first', () => {
    expect(publishedPosts(posts, NOW).map((p) => p.slug)).toEqual(['new', 'old']);
  });

  it('includes a post dated today', () => {
    expect(publishedPosts([post('today', '2026-11-24')], NOW)).toHaveLength(1);
  });
});

describe('getPosts', () => {
  it('reads posts through the content store, with a Date and a rich-text body', async () => {
    const [first] = await getPosts('en', new Date('2030-01-01'));
    expect(first.data.date).toBeInstanceOf(Date);
    expect(first.data.title).toBeTruthy();
    expect(first.slug).toBeTruthy();
    expect(first.body[0]).toHaveProperty('_type');
    expect(first.data.cover?.image.asset._ref).toBeTruthy();
  });
});

describe('formatDate', () => {
  it('uses British day month year', () => {
    expect(formatDate(new Date('2026-11-24'))).toBe('24 November 2026');
  });
});

describe('cover photo credit', () => {
  it('reads the credit with the cover, trimmed, and empty when there is none', async () => {
    const { makeStore } = await import('../../src/lib/sanity');
    const docs = JSON.parse(JSON.stringify((await import('../fixtures/content.json')).default));
    const posts = docs.filter((d: any) => d._type === 'post' && d.language === 'en' && d.cover?.image?.asset?._ref);
    posts[0].cover.credit = ' Photo: Jane Doe ';
    for (const p of posts.slice(1)) delete p.cover.credit;
    const read = await getPosts('en', new Date('2030-01-01'), makeStore(docs));
    expect(read.find((p) => p.id === posts[0]._id)?.data.cover?.credit).toBe('Photo: Jane Doe');
    if (posts[1]) expect(read.find((p) => p.id === posts[1]._id)?.data.cover?.credit).toBe('');
  });
});
