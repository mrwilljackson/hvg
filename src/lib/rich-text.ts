import Markdoc, { type Config, type Node, type RenderableTreeNode } from '@markdoc/markdoc';
import { t as i18n, type Lang } from './i18n';
import { bookingHref, BOOKING_OPTIONS, type BookingOption } from './booking';
import type { Testimonial } from './content';

/** An optimised version of an inline image, keyed by the path Keystatic saved. */
export interface RichTextImage {
  src: string;
  srcset?: string;
  width: number;
  height: number;
}

/** An FAQ as the FAQ block needs it: the question and its (rich text) answer. */
export interface RichTextFaq {
  slug: string;
  question: string;
  answer: AnyNode;
}

export interface RichTextContext {
  /** The language of the page the text is on (English when not given) */
  lang?: Lang;
  images?: Record<string, RichTextImage>;
  testimonials?: Record<string, Testimonial>;
  faqs?: Record<string, RichTextFaq>;
}

type AnyNode = { type: string };
const walk = (node: AnyNode) => (node as unknown as Node).walk();

/** Paths of every image in the text, in order (duplicates removed). */
export function imageSources(node: AnyNode): string[] {
  const found = new Set<string>();
  for (const child of walk(node)) {
    if (child.type === 'image' && typeof child.attributes.src === 'string') found.add(child.attributes.src);
  }
  return [...found];
}

/** Testimonials and FAQs picked in quote and FAQ blocks, in order (duplicates removed). */
export function blockReferences(node: AnyNode): { testimonials: string[]; faqs: string[] } {
  const testimonials = new Set<string>();
  const faqs = new Set<string>();
  for (const child of walk(node)) {
    if (child.type !== 'tag') continue;
    if (child.tag === 'quote' && child.attributes.testimonial) testimonials.add(String(child.attributes.testimonial));
    if (child.tag === 'faq' && child.attributes.faq) faqs.add(String(child.attributes.faq));
  }
  return { testimonials: [...testimonials], faqs: [...faqs] };
}

const { Tag } = Markdoc;

/** Quote block markup (shared by page text and blog posts). */
export function quoteTag(t: Testimonial, lang: Lang = 'en') {
  return new Tag('figure', { class: 'rt-quote fabric-strip-left' }, [
    new Tag('blockquote', { class: 'rt-quote__text' }, [`“${t.quote}”`]),
    new Tag('figcaption', { class: 'rt-quote__cite' }, [t.role ? `${t.name}, ${t.role}` : t.name]),
    // A French quote Hannah hasn't yet checked with the client says it's a translation
    ...(lang === 'fr' && t.translated ? [new Tag('p', { class: 'rt-quote__note' }, [i18n(lang).translatedNote])] : []),
  ]);
}

/** One line per sentence; the last sentence (the invitation) is bold. */
function ctaLines(text: string) {
  const sentences = text.trim().split(/(?<=[.?!])\s+/);
  return sentences.map((s, i) =>
    new Tag('span', { class: i === sentences.length - 1 ? 'rt-cta__line rt-cta__line--last' : 'rt-cta__line' }, [s]),
  );
}

/** Book-a-call box markup (shared by page text and blog posts). */
export function bookCallTag(
  { text, buttonLabel, booking }: { text?: string; buttonLabel?: string; booking?: string },
  lang: Lang = 'en',
) {
  const option = (booking ?? 'none') as BookingOption | 'none';
  return new Tag('aside', { class: 'rt-cta fabric-strip-left' }, [
    ...(text ? [new Tag('p', { class: 'rt-cta__text' }, ctaLines(String(text)))] : []),
    new Tag('p', { class: 'rt-cta__action' }, [
      new Tag('a', { class: 'button button--teal', href: bookingHref(option, lang) }, [String(buttonLabel || i18n(lang).bookACallButton)]),
    ]),
  ]);
}

/** FAQ block markup (shared by page text and blog posts). */
export function faqTag(f: RichTextFaq, ctx: RichTextContext) {
  return new Tag('section', { class: 'rt-faq' }, [
    new Tag('h3', { class: 'rt-faq__question' }, [f.question]),
    new Tag('div', { class: 'rt-faq__answer' }, answerChildren(f.answer, ctx)),
  ]);
}

/** Render one block tag to HTML. */
export const tagHtml = (tag: RenderableTreeNode) => Markdoc.renderers.html(tag);

function buildConfig(ctx: RichTextContext, allowFaq: boolean): Config {
  const { images = {}, testimonials = {}, faqs = {}, lang = 'en' } = ctx;
  const list = lang === 'fr' ? 'French ' : '';
  return {
    nodes: {
      image: {
        attributes: { src: { type: String }, alt: { type: String }, title: { type: String } },
        transform(n) {
          const path = String(n.attributes.src);
          const img = images[path];
          if (!img) throw new Error(`Inline image "${path}" has no optimised version. Re-upload it in Keystatic or fix the path.`);
          return new Tag('img', {
            src: img.src,
            ...(img.srcset ? { srcset: img.srcset, sizes: '(min-width: 1000px) 632px, 100vw' } : {}),
            width: img.width,
            height: img.height,
            alt: n.attributes.alt ?? '',
            ...(n.attributes.title ? { title: n.attributes.title } : {}),
            loading: 'lazy',
            decoding: 'async',
          });
        },
      },
    },
    tags: {
      // Quote block: one of the existing testimonials, in the quote panel style
      quote: {
        selfClosing: true,
        attributes: { testimonial: { type: String, required: true } },
        transform(n) {
          const slug = String(n.attributes.testimonial);
          const t = testimonials[slug];
          if (!t) throw new Error(`Quote block refers to testimonial "${slug}", which is not in the ${list}testimonials. Pick another in Keystatic.`);
          return quoteTag(t, lang);
        },
      },
      // Book a call box: a line of text and a button preselecting a booking option
      bookCall: {
        selfClosing: true,
        attributes: {
          text: { type: String },
          buttonLabel: { type: String },
          booking: { type: String, matches: ['none', ...BOOKING_OPTIONS] },
        },
        transform(n) {
          return bookCallTag(n.attributes, lang);
        },
      },
      ...(allowFaq
        ? {
            // FAQ block: one of the existing FAQs, question and answer
            faq: {
              selfClosing: true,
              attributes: { faq: { type: String, required: true } },
              transform(n) {
                const slug = String(n.attributes.faq);
                const f = faqs[slug];
                if (!f) throw new Error(`FAQ block refers to FAQ "${slug}", which is not in the ${list}FAQs. Pick another in Keystatic.`);
                return faqTag(f, ctx);
              },
            },
          }
        : {}),
    },
  };
}

/** An FAQ answer's rendered children (no FAQ blocks inside answers, so they can't nest). */
function answerChildren(answer: AnyNode, ctx: RichTextContext): RenderableTreeNode[] {
  const tree = Markdoc.transform(answer as unknown as Node, buildConfig(ctx, false));
  return Markdoc.Tag.isTag(tree) ? tree.children : [tree];
}

/**
 * Render rich text saved by Keystatic's formatting toolbar to HTML (text is escaped).
 * Inline images are swapped for their optimised versions; quote, book-a-call and
 * FAQ blocks are drawn in the site's styles. A missing image, testimonial or FAQ
 * stops the build with a message naming it.
 *
 * Keystatic bundles Markdoc 0.4, the site uses 0.5; their syntax trees have the
 * same shape, so the node is accepted structurally rather than by class.
 */
export function renderRichText(node: AnyNode, ctx: RichTextContext = {}): string {
  return Markdoc.renderers.html(Markdoc.transform(node as unknown as Node, buildConfig(ctx, true)));
}

/** Render just an FAQ answer (for the FAQ page). */
export function renderFaqAnswer(answer: AnyNode, ctx: RichTextContext = {}): string {
  return Markdoc.renderers.html(answerChildren(answer, ctx));
}
