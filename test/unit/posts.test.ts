import { describe, expect, it } from 'vitest';
import { formatDate, publishedPosts } from '../../src/lib/posts';

const post = (id: string, date: string, draft: boolean) => ({ id, data: { date: new Date(date), draft } });
const NOW = new Date('2026-11-24T12:00:00Z');

describe('publishedPosts', () => {
  const posts = [
    post('old', '2026-01-10', false),
    post('draft', '2026-06-01', true),
    post('new', '2026-11-20', false),
    post('future', '2026-12-25', false),
  ];

  it('leaves out drafts and posts dated in the future', () => {
    expect(publishedPosts(posts, NOW).map((p) => p.id)).not.toContain('draft');
    expect(publishedPosts(posts, NOW).map((p) => p.id)).not.toContain('future');
  });

  it('lists newest first', () => {
    expect(publishedPosts(posts, NOW).map((p) => p.id)).toEqual(['new', 'old']);
  });

  it('includes a post dated today', () => {
    expect(publishedPosts([post('today', '2026-11-24', false)], NOW)).toHaveLength(1);
  });
});

describe('formatDate', () => {
  it('uses British day month year', () => {
    expect(formatDate(new Date('2026-11-24'))).toBe('24 November 2026');
  });
});
