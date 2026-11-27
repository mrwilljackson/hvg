import type { PortableTextBlock } from '@portabletext/types';
import { getFaqs, getTestimonials } from './content';
import type { Lang } from './i18n';
import { blockReferences, type RichTextContext, type RichTextFaq } from './rich-text';
import { richTextImages } from './rich-text-images';

/**
 * Everything renderRichText needs for one or more rich-text fields: the
 * testimonials and FAQs their blocks pick (keyed by document id, which is what
 * a block references), and optimised versions of every inline image (including
 * images inside the picked FAQs' answers).
 */
export async function richTextContext(texts: PortableTextBlock[][], lang: Lang = 'en'): Promise<RichTextContext> {
  const [allTestimonials, allFaqs] = await Promise.all([getTestimonials(lang), getFaqs(lang)]);
  const testimonials = Object.fromEntries(allTestimonials.map((t) => [`testimonial-${lang}-${t.slug}`, t]));
  const faqs: Record<string, RichTextFaq> = Object.fromEntries(
    allFaqs.map((f) => [`faq-${lang}-${f.slug}`, { slug: f.slug, question: f.question, answer: f.answer }]),
  );

  // Images live in the page's own text and in any FAQ answers it pulls in
  const withFaqAnswers = [...texts];
  for (const blocks of texts) {
    for (const id of blockReferences(blocks).faqs) {
      const f = faqs[id];
      if (f) withFaqAnswers.push(f.answer);
    }
  }
  const images = Object.assign({}, ...withFaqAnswers.map(richTextImages));
  return { lang, testimonials, faqs, images };
}
