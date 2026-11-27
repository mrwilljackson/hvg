import { describe, expect, it } from 'vitest';
import { makeStore } from '../../src/lib/sanity';
import { richTextContext } from '../../src/lib/rich-text-context';
import { renderRichText } from '../../src/lib/rich-text';
import { block, faqBlock, quoteBlock } from './pt';

describe('richTextContext keys by the real document id', () => {
  const store = makeStore([
    { _id: 'a1b2c3', _type: 'testimonial', language: 'en', slug: { current: 'clarity' }, name: 'Rose', quote: 'Great.' },
    { _id: 'x9y8z7', _type: 'faq', language: 'en', slug: { current: 'booking' }, question: 'How?', answer: [block('Like so.')] },
  ]);

  it('renders a quote and an FAQ whose ids are not built from their slugs', async () => {
    const ctx = await richTextContext([[]], 'en', store);
    const html = renderRichText([quoteBlock('a1b2c3'), faqBlock('x9y8z7')], ctx, 'page-story-en');
    expect(html).toContain('“Great.”');
    expect(html).toContain('<h3 class="rt-faq__question">How?</h3>');
  });
});
