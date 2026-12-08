import { describe, expect, it } from 'vitest';
import { loadContent, makeStore, type Doc } from '../../src/lib/sanity';
import { missingTranslations } from '../../scripts/check-translations';

const faq = (language: string, slug: string, question: string): Doc => ({ _id: `faq-${language}-${slug}`, _type: 'faq', language, slug: { current: slug }, question });
const person = (language: string, slug: string, name: string): Doc => ({ _id: `t-${language}-${slug}`, _type: 'testimonial', language, slug: { current: slug }, name });
const post = (id: string, language: string, title: string, translationOf?: string): Doc => ({
  _id: id,
  _type: 'post',
  language,
  title,
  ...(translationOf ? { translationOf: { _ref: translationOf } } : {}),
});

describe('missingTranslations', () => {
  it('lists English documents with no French twin, by English title', () => {
    const store = makeStore([
      { _id: 'page-home-en', _type: 'pageHome', language: 'en' },
      { _id: 'page-home-fr', _type: 'pageHome', language: 'fr' },
      { _id: 'page-bookACall-en', _type: 'pageBookACall', language: 'en' },
      faq('en', 'book', 'How do I book?'),
      faq('en', 'paired', 'Paired?'),
      faq('fr', 'paired', 'Apparié ?'),
      person('en', 'anne', 'Anne'),
      person('fr', 'anne', 'Anne'),
      person('en', 'bob', 'Bob'),
      post('post-en-hello', 'en', 'Hello'),
      post('post-en-paired', 'en', 'Paired post'),
      post('random-id-xyz', 'fr', 'Article apparié', 'post-en-paired'),
    ]);
    expect(missingTranslations(store)).toEqual([
      'Page "bookACall" has no French version',
      'FAQ "How do I book?" has no French version',
      'Testimonial "Bob" has no French version',
      'Post "Hello" has no French version',
    ]);
  });

  // Hannah may publish English content before its French version, so only the
  // pages, which always exist in both languages, are checked in the real content
  it('finds every page paired in the real content', async () => {
    expect(missingTranslations(await loadContent()).filter((line) => line.startsWith('Page '))).toEqual([]);
  });
});
