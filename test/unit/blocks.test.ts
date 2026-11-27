import { describe, expect, it } from 'vitest';
import { renderRichText, renderFaqAnswer, blockReferences } from '../../src/lib/rich-text';
import type { Testimonial } from '../../src/lib/content';
import { block, bookCallBlock, faqBlock, quoteBlock, span } from './pt';

const roseline: Testimonial = {
  id: 'testimonial-en-roseline-clarity',
  slug: 'roseline-clarity',
  name: 'Roseline',
  role: 'Deputy Country Director, International NGO',
  quote: 'I was really surprised by how much clarity I gained.',
  homeFeature: true,
  reviewsPage: false,
};
const faq = {
  slug: 'how-do-i-book',
  question: 'How do I book a discovery call?',
  answer: [block([span('Use the '), span('book a call', ['strong']), span(' page.')])],
};
const ROSELINE = 'testimonial-en-roseline-clarity';
const FAQ = 'faq-en-how-do-i-book';
const ctx = { testimonials: { [ROSELINE]: roseline }, faqs: { [FAQ]: faq } };
const render = (blocks: any[], source = 'page-story-en') => renderRichText(blocks, ctx, source);

describe('quote block', () => {
  it('shows the chosen testimonial in the quote panel style', () => {
    expect(render([block('Before'), quoteBlock(ROSELINE), block('After')])).toBe(
      '<article><p>Before</p><figure class="rt-quote fabric-strip-left"><blockquote class="rt-quote__text">“I was really surprised by how much clarity I gained.”</blockquote><figcaption class="rt-quote__cite">Roseline, Deputy Country Director, International NGO</figcaption></figure><p>After</p></article>',
    );
  });
  it('stops the build naming both the page and the missing testimonial', () => {
    expect(() => render([quoteBlock('testimonial-en-deleted-one')], 'page-facilitation-en')).toThrow(
      /page-facilitation-en[\s\S]*testimonial-en-deleted-one|testimonial-en-deleted-one[\s\S]*page-facilitation-en/,
    );
  });
});

describe('book a call block', () => {
  it('shows the text and a button that preselects the chosen option', () => {
    const html = render([bookCallBlock({ text: 'Ready to talk?', buttonLabel: 'book a call here', booking: 'coaching' })]);
    expect(html).toBe(
      '<article><aside class="rt-cta fabric-strip-left"><p class="rt-cta__text"><span class="rt-cta__line rt-cta__line--last">Ready to talk?</span></p><p class="rt-cta__action"><a class="button button--teal" href="/book-a-call?type=coaching">book a call here</a></p></aside></article>',
    );
  });
  it('puts each sentence on its own line, with only the last one bold', () => {
    const html = render([bookCallBlock({ text: 'Interested to journey together? Let’s have a conversation.', buttonLabel: 'book', booking: 'none' })]);
    expect(html).toContain('<span class="rt-cta__line">Interested to journey together?</span>');
    expect(html).toContain('<span class="rt-cta__line rt-cta__line--last">Let’s have a conversation.</span>');
  });
  it('links plainly when no option is chosen, and leaves out an empty text', () => {
    const html = render([bookCallBlock({ buttonLabel: 'book' })]);
    expect(html).toContain('href="/book-a-call"');
    expect(html).not.toContain('rt-cta__text');
  });
});

describe('FAQ block', () => {
  it('shows the chosen question and its formatted answer', () => {
    expect(render([faqBlock(FAQ)])).toBe(
      '<article><section class="rt-faq"><h3 class="rt-faq__question">How do I book a discovery call?</h3><div class="rt-faq__answer"><p>Use the <strong>book a call</strong> page.</p></div></section></article>',
    );
  });
  it('stops the build naming both the page and the missing FAQ', () => {
    expect(() => render([faqBlock('faq-en-gone')], 'post-en-hello')).toThrow(/post-en-hello[\s\S]*faq-en-gone|faq-en-gone[\s\S]*post-en-hello/);
  });
  it('refuses an FAQ block inside an FAQ answer, so they cannot nest', () => {
    expect(() => renderFaqAnswer([faqBlock(FAQ)], ctx, 'faq-en-x')).toThrow(/faq/i);
  });
  it('renders an answer without the article wrapper', () => {
    expect(renderFaqAnswer(faq.answer, ctx)).toBe('<p>Use the <strong>book a call</strong> page.</p>');
  });
});

describe('blockReferences', () => {
  it('lists the testimonials and FAQs a text uses, by document id', () => {
    expect(blockReferences([quoteBlock('a'), faqBlock('b'), quoteBlock('c'), quoteBlock('a')])).toEqual({ testimonials: ['a', 'c'], faqs: ['b'] });
  });
});
