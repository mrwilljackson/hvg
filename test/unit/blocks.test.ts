import Markdoc from '@markdoc/markdoc';
import { describe, expect, it } from 'vitest';
import { renderRichText, blockReferences } from '../../src/lib/rich-text';
import type { Testimonial } from '../../src/lib/content';

const roseline: Testimonial = {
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
  answer: Markdoc.parse('Use the **book a call** page.'),
};
const render = (src: string) =>
  renderRichText(Markdoc.parse(src), { testimonials: { [roseline.slug]: roseline }, faqs: { [faq.slug]: faq } });

describe('quote block', () => {
  it('shows the chosen testimonial in the quote panel style', () => {
    const html = render('Before\n\n{% quote testimonial="roseline-clarity" /%}\n\nAfter');
    expect(html).toContain('class="rt-quote');
    expect(html).toContain('I was really surprised by how much clarity I gained.');
    expect(html).toContain('Roseline, Deputy Country Director, International NGO');
  });
  it('stops the build with a clear message when the testimonial no longer exists', () => {
    expect(() => render('{% quote testimonial="deleted-one" /%}')).toThrow(/deleted-one/);
  });
});

describe('book a call block', () => {
  it('shows the text and a button that preselects the chosen option', () => {
    const html = render('{% bookCall text="Ready to talk?" buttonLabel="book a call here" booking="coaching" /%}');
    expect(html).toContain('class="rt-cta');
    expect(html).toContain('Ready to talk?');
    expect(html).toMatch(/<a class="button button--teal" href="\/book-a-call\?type=coaching">book a call here<\/a>/);
  });
  it('puts each sentence on its own line, with only the last one bold', () => {
    const html = render('{% bookCall text="Interested to journey together? Let’s have a conversation." buttonLabel="book" booking="none" /%}');
    expect(html).toContain('<span class="rt-cta__line">Interested to journey together?</span>');
    expect(html).toContain('<span class="rt-cta__line rt-cta__line--last">Let’s have a conversation.</span>');
  });
  it('links plainly when no option is chosen', () => {
    expect(render('{% bookCall text="Hi" buttonLabel="book" booking="none" /%}')).toContain('href="/book-a-call"');
  });
});

describe('FAQ block', () => {
  it('shows the chosen question and its formatted answer', () => {
    const html = render('{% faq faq="how-do-i-book" /%}');
    expect(html).toContain('class="rt-faq');
    expect(html).toContain('How do I book a discovery call?');
    expect(html).toContain('<strong>book a call</strong>');
  });
  it('stops the build with a clear message when the FAQ no longer exists', () => {
    expect(() => render('{% faq faq="gone" /%}')).toThrow(/gone/);
  });
});

describe('blockReferences', () => {
  it('lists the testimonials and FAQs a text uses', () => {
    const node = Markdoc.parse('{% quote testimonial="a" /%}\n\n{% faq faq="b" /%}\n\n{% quote testimonial="c" /%}');
    expect(blockReferences(node)).toEqual({ testimonials: ['a', 'c'], faqs: ['b'] });
  });
});
