import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list';
import { defineField, defineType } from 'sanity';
import { language, photoCredit, required, richText, FAQ_SLUG_NOTE, POST_SLUG_NOTE, slug, str, TESTIMONIAL_SLUG_NOTE, tick, txt } from './fields';

const frenchOnly = ({ document }: { document?: { [key: string]: unknown } }) => document?.language !== 'fr';

export const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  fields: [
    language(),
    str('question', 'Question', { required: true }),
    slug(FAQ_SLUG_NOTE('how-do-i-book')),
    richText('answer', 'Answer', { faqBlock: false }),
  ],
  preview: { select: { title: 'question', subtitle: 'language' } },
});

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Review',
  type: 'document',
  fields: [
    language(),
    str('name', 'Name', { required: true }),
    slug(TESTIMONIAL_SLUG_NOTE('roseline-clarity')),
    str('role', 'Role and organisation'),
    txt('quote', 'Quote', { required: true }),
    tick('homeFeature', 'Home page feature', { description: 'The home page shows one of the ticked quotes at random.' }),
    tick('reviewsPage', 'Reviews page', { description: 'Ticked quotes are listed on the Reviews page.' }),
    defineField({
      ...tick('translated', 'Translated from English (not yet checked with the client)', {
        description: 'While ticked, the quote shows "Traduit de l\'anglais". Untick once the client has seen the French wording.',
      }),
      hidden: frenchOnly,
    }),
    // The order Hannah drags testimonials into (Reviews → On the reviews page). Hidden.
    orderRankField({ type: 'testimonial' }),
  ],
  orderings: [orderRankOrdering],
  preview: { select: { title: 'name', subtitle: 'quote' } },
});

export const post = defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  fields: [
    language(),
    str('title', 'Title', { required: true }),
    slug(POST_SLUG_NOTE),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
      description: 'Posts dated in the future appear the next time the site is rebuilt, not automatically on that date.',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: required,
    }),
    defineField({
      name: 'translationOf',
      title: 'English version of this post',
      type: 'reference',
      description: 'The language switch on this post goes to its English version, and back.',
      to: [{ type: 'post' }],
      // Weak, so either language can be unpublished without the other blocking it.
      // The site drops the language switch while one of the two is unpublished.
      weak: true,
      hidden: frenchOnly,
      // Always English posts, whatever this post's own language (it is only shown for French ones).
      // "Create new" is off: a post made here would not be English. Write the English post first.
      options: { filter: () => ({ filter: 'language == $lang', params: { lang: 'en' } }), disableNew: true },
    }),
    txt('summary', 'Summary (shown on the blog page)'),
    defineField({
      name: 'cover',
      title: 'Cover photo (optional)',
      type: 'object',
      description: 'Without a photo, the post shows no picture at the top, and the blog page shows the fabric pattern in its place.',
      fields: [
        defineField({ name: 'image', title: 'Cover photo', type: 'image' }),
        str('alt', 'Description of the photo', {
          description: 'For people using screen readers. Leave empty if there is no photo.',
        }),
        photoCredit('Cover photo credit (optional)'),
      ],
    }),
    richText('content', 'Post'),
  ],
  preview: { select: { title: 'title', subtitle: 'date' } },
});

export const fabric = defineType({
  name: 'fabric',
  title: 'Fabric',
  type: 'document',
  fields: [
    str('name', 'Name', { required: true }),
    defineField({ name: 'slug', title: 'File name', type: 'slug', options: { source: 'name' }, validation: required }),
    defineField({
      name: 'tile',
      title: 'Seamless tile (PNG, about 1200 × 1200)',
      type: 'image',
      validation: required,
    }),
  ],
  preview: { select: { title: 'name', media: 'tile' } },
});
