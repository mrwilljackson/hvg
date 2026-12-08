import { toHTML, type PortableTextHtmlComponents } from '@portabletext/to-html';
import type { PortableTextBlock } from '@portabletext/types';
import Slugger from 'github-slugger';
import { t as i18n, type Lang } from './i18n';
import { bookingHref, type BookingOption } from './booking';
import type { Testimonial } from './content-types';

/** An optimised version of an inline image, keyed by its Sanity asset id. */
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
  answer: PortableTextBlock[];
}

export interface RichTextContext {
  /** The language of the page the text is on (English when not given) */
  lang?: Lang;
  /**
   * Draw blog text the way Astro's Markdoc did: heading ids, self-closed breaks and
   * rules, `&#39;` for apostrophes, and images without a srcset. Blocks inside it
   * (quote, book a call, FAQ) are drawn as in page text, as they always were.
   */
  blog?: boolean;
  /** Keyed by Sanity asset id */
  images?: Record<string, RichTextImage>;
  /** Keyed by document `_id`, which a quote block references */
  testimonials?: Record<string, Testimonial>;
  /** Keyed by document `_id`, which an FAQ block references */
  faqs?: Record<string, RichTextFaq>;
}

type Block = { _type: string; _key?: string; [field: string]: any };

/** Asset ids of every inline image in the text, in order (duplicates removed). */
export function imageSources(blocks: PortableTextBlock[]): string[] {
  const found = new Set<string>();
  for (const b of blocks as Block[]) if (b._type === 'inlineImage' && b.asset?._ref) found.add(b.asset._ref);
  return [...found];
}

/** Document ids of the testimonials and FAQs picked in quote and FAQ blocks, in order (duplicates removed). */
export function blockReferences(blocks: PortableTextBlock[]): { testimonials: string[]; faqs: string[] } {
  const testimonials = new Set<string>();
  const faqs = new Set<string>();
  for (const b of blocks as Block[]) {
    if (b._type === 'quoteBlock' && b.testimonial?._ref) testimonials.add(b.testimonial._ref);
    if (b._type === 'faqBlock' && b.faq?._ref) faqs.add(b.faq._ref);
  }
  return { testimonials: [...testimonials], faqs: [...faqs] };
}

// Page text was drawn by Markdoc's HTML renderer: & < > " escaped, nothing else.
const PAGE_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escapePage = (s: string) => s.replace(/[&<>"]/g, (c) => PAGE_ESCAPES[c]);
// Blog text was drawn by Astro, which also escapes the apostrophe.
const BLOG_ESCAPES: Record<string, string> = { ...PAGE_ESCAPES, "'": '&#39;' };
const escapeBlog = (s: string) => s.replace(/[&<>"']/g, (c) => BLOG_ESCAPES[c]);

/** Quote block markup (shared by page text and blog posts). */
export function quoteHtml(t: Testimonial, lang: Lang = 'en'): string {
  const cite = t.role ? `${t.name}, ${t.role}` : t.name;
  // A French quote Hannah hasn't yet checked with the client says it's a translation
  const note = lang === 'fr' && t.translated ? `<p class="rt-quote__note">${escapePage(i18n(lang).translatedNote)}</p>` : '';
  return (
    `<figure class="rt-quote fabric-strip-left">` +
    `<blockquote class="rt-quote__text">${escapePage(`“${t.quote}”`)}</blockquote>` +
    `<figcaption class="rt-quote__cite">${escapePage(cite)}</figcaption>` +
    note +
    `</figure>`
  );
}

/** One line per sentence; the last sentence (the invitation) is bold. */
function ctaLines(text: string): string {
  const sentences = text.trim().split(/(?<=[.?!])\s+/);
  return sentences
    .map((s, i) => `<span class="${i === sentences.length - 1 ? 'rt-cta__line rt-cta__line--last' : 'rt-cta__line'}">${escapePage(s)}</span>`)
    .join('');
}

/** Book-a-call box markup (shared by page text and blog posts). */
export function bookCallHtml(
  { text, buttonLabel, booking }: { text?: string; buttonLabel?: string; booking?: string },
  lang: Lang = 'en',
): string {
  const option = (booking ?? 'none') as BookingOption | 'none';
  const label = String(buttonLabel || i18n(lang).bookACallButton);
  return (
    `<aside class="rt-cta fabric-strip-left">` +
    (text ? `<p class="rt-cta__text">${ctaLines(String(text))}</p>` : '') +
    `<p class="rt-cta__action"><a class="button button--teal" href="${escapePage(bookingHref(option, lang))}">${escapePage(label)}</a></p>` +
    `</aside>`
  );
}

/** FAQ block markup (shared by page text and blog posts). */
export function faqHtml(f: RichTextFaq, ctx: RichTextContext, source?: string): string {
  return (
    `<section class="rt-faq">` +
    `<h3 class="rt-faq__question">${escapePage(f.question)}</h3>` +
    `<div class="rt-faq__answer">${renderFaqAnswer(f.answer, ctx, source)}</div>` +
    `</section>`
  );
}

/** Join consecutive block-quote paragraphs into one quote, as the Markdoc blockquote they came from was. */
function groupQuotes(blocks: PortableTextBlock[]): PortableTextBlock[] {
  const out: Block[] = [];
  for (const b of blocks as Block[]) {
    const isQuote = b._type === 'block' && b.style === 'blockquote' && !b.listItem;
    const last = out[out.length - 1];
    if (isQuote && last?._type === 'blockquoteGroup') last.blocks.push({ ...b, style: 'normal' });
    else if (isQuote) out.push({ _type: 'blockquoteGroup', _key: b._key, blocks: [{ ...b, style: 'normal' }] });
    else out.push(b);
  }
  return out as unknown as PortableTextBlock[];
}

const plainText = (b: { children?: any[] }): string => (b.children ?? []).map((c: any) => c.text ?? '').join('');

type Flavour = { blog: boolean; allowFaq: boolean };

function render(blocks: PortableTextBlock[], ctx: RichTextContext, source: string | undefined, flavour: Flavour): string {
  const { images = {}, testimonials = {}, faqs = {}, lang = 'en' } = ctx;
  const list = lang === 'fr' ? 'French ' : '';
  const where = source ? `"${source}"` : 'rich text';
  const escape = flavour.blog ? escapeBlog : escapePage;
  const slugger = new Slugger();
  const inner = (bs: PortableTextBlock[]) => render(bs, ctx, source, flavour);

  const image = (v: Block) => {
    const id = String(v.asset?._ref);
    const img = images[id];
    if (!img) throw new Error(`Inline image "${id}" in ${where} has no optimised version. Re-upload it in the Studio or fix the reference.`);
    const alt = escape(String(v.alt ?? ''));
    const tag = flavour.blog
      ? `<img src="${escape(img.src)}" alt="${alt}" loading="lazy" decoding="async" width="${img.width}" height="${img.height}">`
      : `<img src="${escape(img.src)}"` +
        (img.srcset ? ` srcset="${escape(img.srcset)}" sizes="(min-width: 1000px) 632px, 100vw"` : '') +
        ` width="${img.width}" height="${img.height}" alt="${alt}"` +
        (v.title ? ` title="${escape(String(v.title))}"` : '') +
        ` loading="lazy" decoding="async">`;
    // A credit makes the photo a figure, with the credit as its caption. Without one
    // the photo keeps the markup it has always had.
    const credit = String(v.credit ?? '').trim();
    if (!credit) return `<p>${tag}</p>`;
    return `<figure class="rt-photo">${tag}<figcaption class="photo-credit">${escape(credit)}</figcaption></figure>`;
  };

  const heading = (level: number) =>
    (({ children, value }: any) =>
      flavour.blog
        ? `<h${level} id="${slugger.slug(plainText(value))}">${children}</h${level}>`
        : `<h${level}>${children}</h${level}>`);

  const components: Partial<PortableTextHtmlComponents> = {
    escapeHTML: escape,
    hardBreak: () => (flavour.blog ? '<br/>' : '<br>'),
    block: {
      normal: ({ children }) => `<p>${children}</p>`,
      h2: heading(2),
      h3: heading(3),
    },
    marks: {
      strong: ({ children }) => `<strong>${children}</strong>`,
      em: ({ children }) => `<em>${children}</em>`,
      link: ({ children, value }) => `<a href="${escape(String(value?.href ?? ''))}">${children}</a>`,
    },
    types: {
      divider: () => (flavour.blog ? '<hr/>' : '<hr>'),
      inlineImage: ({ value }) => image(value as Block),
      blockquoteGroup: ({ value }) => `<blockquote>${inner((value as Block).blocks as PortableTextBlock[])}</blockquote>`,
      quoteBlock: ({ value }) => {
        const id = String((value as Block).testimonial?._ref);
        const t = testimonials[id];
        if (!t) throw new Error(`Quote block in ${where} refers to testimonial "${id}", which is not among the published ${list}testimonials. Publish it, or pick another.`);
        return quoteHtml(t, lang);
      },
      bookCallBlock: ({ value }) => bookCallHtml(value as any, lang),
      faqBlock: ({ value }) => {
        const id = String((value as Block).faq?._ref);
        if (!flavour.allowFaq) throw new Error(`FAQ block "${id}" in ${where}: an FAQ answer cannot hold an FAQ block.`);
        const f = faqs[id];
        if (!f) throw new Error(`FAQ block in ${where} refers to FAQ "${id}", which is not among the published ${list}FAQs. Publish it, or pick another.`);
        return faqHtml(f, ctx, id);
      },
    },
  };
  return toHTML(groupQuotes(blocks), {
    components,
    onMissingComponent: (message) => {
      throw new Error(`${message} (in ${where})`);
    },
  });
}

/**
 * Render rich text (Portable Text) to HTML, in exactly the markup the Markdoc
 * renderer drew: wrapped in `<article>`, text escaped. Inline images are swapped
 * for their optimised versions; quote, book-a-call and FAQ blocks are drawn in
 * the site's styles. A missing image, testimonial or FAQ stops the build with a
 * message naming it and `source`, the document the text is in.
 */
export function renderRichText(blocks: PortableTextBlock[], ctx: RichTextContext = {}, source?: string): string {
  return `<article>${render(blocks, ctx, source, { blog: Boolean(ctx.blog), allowFaq: true })}</article>`;
}

/** Render just an FAQ answer (for the FAQ page): no wrapper, and no FAQ blocks inside, so they can't nest. */
export function renderFaqAnswer(blocks: PortableTextBlock[], ctx: RichTextContext = {}, source?: string): string {
  return render(blocks, ctx, source, { blog: false, allowFaq: false });
}
