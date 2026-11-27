import { describe, expect, it } from 'vitest';
import { twinOf } from '../../src/lib/post-twins';

const post = (slug: string, opts: { date?: string; translationOf?: string } = {}) => ({
  slug,
  data: { date: new Date(opts.date ?? '2026-01-01'), translationOf: opts.translationOf ?? null },
});
const NOW = new Date('2026-06-01');

describe('twinOf', () => {
  const en = [post('hello'), post('only-english')];
  const fr = [post('bonjour', { translationOf: 'hello' }), post('futur', { translationOf: 'only-english', date: '2027-01-01' })];

  it('finds the French twin of an English post, and back', () => {
    expect(twinOf(en[0], 'en', en, fr, NOW)).toBe('/fr/blog/bonjour');
    expect(twinOf(fr[0], 'fr', en, fr, NOW)).toBe('/blog/hello');
  });

  it('gives none when the twin is missing or not yet due', () => {
    expect(twinOf(post('lonely'), 'en', en, fr, NOW)).toBeNull();
    expect(twinOf(en[1], 'en', en, fr, NOW)).toBeNull();
  });
});
