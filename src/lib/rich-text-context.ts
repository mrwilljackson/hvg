import { getFaqs, getTestimonials } from './content';
import { blockReferences, type RichTextContext, type RichTextFaq } from './rich-text';
import { richTextImages } from './rich-text-images';

type AnyNode = { type: string };

/**
 * Everything renderRichText needs for one or more rich-text fields: the
 * testimonials and FAQs their blocks pick, and optimised versions of every
 * inline image (including images inside the picked FAQs' answers).
 * `source` names the content file each node came from, for error messages.
 */
export async function richTextContext(texts: { node: AnyNode; source: string }[]): Promise<RichTextContext> {
  const [allTestimonials, allFaqs] = await Promise.all([getTestimonials(), getFaqs()]);
  const testimonials = Object.fromEntries(allTestimonials.map((t) => [t.slug, t]));
  const faqs: Record<string, RichTextFaq> = Object.fromEntries(
    allFaqs.map((f) => [f.slug, { slug: f.slug, question: f.question, answer: f.answer.node }]),
  );

  // Images live in the page's own text and in any FAQ answers it pulls in
  const withFaqAnswers = [...texts];
  for (const { node } of texts) {
    for (const slug of blockReferences(node).faqs) {
      const f = faqs[slug];
      if (f) withFaqAnswers.push({ node: f.answer, source: `faqs/${slug}.yaml` });
    }
  }
  const imageMaps = await Promise.all(withFaqAnswers.map(({ node, source }) => richTextImages(node, source)));
  return { testimonials, faqs, images: Object.assign({}, ...imageMaps) };
}
