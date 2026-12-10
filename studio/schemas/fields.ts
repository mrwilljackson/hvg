import { defineArrayMember, defineField } from 'sanity';
import { BOOKING_SELECT_OPTIONS } from '../shared/booking';

/*
 * Field builders shared by the document types. Labels and descriptions are
 * the wording Hannah has always seen.
 */

export const required = <R extends { required: () => R }>(rule: R): R => rule.required();

export const LANGUAGES = [
  { title: 'English', value: 'en' },
  { title: 'French', value: 'fr' },
] as const;

/** Set by where the document is created, never typed. */
export const language = () =>
  defineField({
    name: 'language',
    title: 'Language',
    type: 'string',
    readOnly: true,
    options: { list: [...LANGUAGES] },
  });

export const str = (name: string, title: string, opts: { description?: string; required?: boolean } = {}) =>
  defineField({
    name,
    title,
    type: 'string',
    ...(opts.description ? { description: opts.description } : {}),
    ...(opts.required ? { validation: required } : {}),
  });

export const txt = (name: string, title: string, opts: { description?: string; required?: boolean } = {}) =>
  defineField({
    name,
    title,
    type: 'text',
    ...(opts.description ? { description: opts.description } : {}),
    ...(opts.required ? { validation: required } : {}),
  });

export const tick = (name: string, title: string, opts: { description?: string; initialValue?: boolean } = {}) =>
  defineField({
    name,
    title,
    type: 'boolean',
    ...(opts.description ? { description: opts.description } : {}),
    initialValue: opts.initialValue ?? false,
  });

export const bookingSelect = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    type: 'string',
    description,
    options: { list: [...BOOKING_SELECT_OPTIONS] },
    initialValue: 'none',
  });

/** The optional credit shown in small grey text under a photo on the site. */
export const photoCredit = (title = 'Photo credit (optional)') =>
  defineField({
    name: 'credit',
    title,
    type: 'string',
    description:
      'Shown in small grey text under the photo, e.g. "© Jane Doe" or "Photo: Jane Doe / UNICEF". Leave empty for Hannah\'s own or commissioned photos.',
  });

/**
 * A photo: the image with a required description, an optional crop, and a hotspot that says which part stays in view.
 * Photos shown on the site also take a credit; the social sharing image, never shown, does not (`credit: false`).
 */
export const photo = (name: string, title: string, { credit = true }: { credit?: boolean } = {}) =>
  defineField({
    name,
    title,
    type: 'image',
    options: { hotspot: true },
    validation: required,
    fields: [
      defineField({
        name: 'alt',
        title: 'Description of the photo',
        type: 'string',
        description: 'Describe the photo for people who cannot see it, e.g. "Hannah smiling at her desk".',
        validation: required,
      }),
      ...(credit ? [photoCredit()] : []),
    ],
  });

/**
 * A button. The object itself is required: Sanity does not check the required
 * text inside an object that was never set, so a new card could otherwise be
 * published with an empty button. Every button was required in Keystatic.
 */
export const button = (name = 'button', title = 'Button') =>
  defineField({
    name,
    title,
    type: 'object',
    validation: required,
    fields: [
      str('label', 'Button text', { required: true }),
      str('href', 'Link (optional)', {
        description: 'Leave empty for a "book a call" button. Otherwise e.g. /faq or /consulting.',
      }),
      bookingSelect(
        'booking',
        'Booking option',
        'For "book a call" buttons: which option is already selected on the Book a call page.',
      ),
    ],
  });

export const seo = () =>
  defineField({
    name: 'seo',
    title: 'Search engines',
    type: 'object',
    fields: [
      str('title', 'Page title (browser tab and Google)'),
      txt('description', 'Short description for Google'),
    ],
  });

export const fabricRef = () =>
  defineField({
    name: 'fabric',
    title: 'Page fabric',
    type: 'reference',
    description: 'Fabric used for this page. Leave empty to use the default from Site settings.',
    to: [{ type: 'fabric' }],
  });

export const showTestimonial = (initialValue: boolean) =>
  tick('showTestimonial', 'Show a review on this page', { initialValue });

/** An array member: a heading, text and a button. */
export const card = (title: string) =>
  defineArrayMember({
    type: 'object',
    title,
    fields: [str('heading', 'Heading', { required: true }), txt('body', 'Text'), button()],
    preview: { select: { title: 'heading' } },
  });

/** The book a call box at the end of each blog post, the blog page, and on the home page. */
export const blogCta = () =>
  defineField({
    name: 'blogCta',
    title: 'Book a call box (blog and home page)',
    type: 'object',
    fields: [txt('text', 'Text'), str('buttonLabel', 'Button text')],
  });

/**
 * A reference that only offers documents in the language of the document being
 * edited. "Create new" is off: it would offer both languages' templates, and a
 * document made there in the wrong language would never be offered here again.
 */
export const sameLanguageRef = (name: string, title: string, to: string, opts: { required?: boolean } = {}) =>
  defineField({
    name,
    title,
    type: 'reference',
    to: [{ type: to }],
    options: { filter: languageFilter, disableNew: true },
    ...(opts.required ? { validation: required } : {}),
  });

export const languageFilter = ({ document }: { document?: { [key: string]: unknown } }) => ({
  filter: 'language == $lang',
  params: { lang: document?.language },
});

/** FAQs: the slug is the question's anchor on the FAQ page, and pairs a French FAQ with its English twin. */
export const FAQ_SLUG_NOTE = (example: string) =>
  `English: must be unique, e.g. "${example}". It is the question's address on the FAQ page (…/faq#${example}), so changing it breaks existing links. ` +
  `French: use exactly the English version's slug, e.g. "${example}". That is how the two are paired as translations.`;

/** Testimonials: the slug pairs a French testimonial with its English twin. */
export const TESTIMONIAL_SLUG_NOTE = (example: string) =>
  `English: must be unique, e.g. "${example}". ` +
  `French: use exactly the English version's slug, e.g. "${example}". That is how the two are paired as translations.`;

/** Posts: French posts have their own slugs and pair through "English version of this post". */
export const POST_SLUG_NOTE = "The post's address. Changing it breaks existing links. A French post has its own French slug.";

/** A slug that only has to be unique within its language, so a French document can share its English twin's slug. */
export const slug = (description: string) =>
  defineField({
    name: 'slug',
    title: 'File name',
    type: 'slug',
    description,
    validation: required,
    options: {
      source: (doc: any) => doc.title ?? doc.name ?? doc.question,
      isUnique: async (value, context) => {
        const { document, getClient } = context;
        const id = (document?._id ?? '').replace(/^drafts\./, '');
        const found = await getClient({ apiVersion: '2024-01-01' }).fetch(
          'count(*[_type == $type && language == $lang && slug.current == $slug && !(_id in [$id, "drafts." + $id])])',
          { type: document?._type, lang: document?.language, slug: value, id },
        );
        return found === 0;
      },
    },
  });

/**
 * Body copy: headings, bold, italic, lists, links, quotes and dividers, plus
 * blocks Hannah can insert between paragraphs. Quotes and FAQs are picked from
 * the existing lists in the same language, never typed in.
 */
export const richText = (name: string, title: string, { faqBlock = true }: { faqBlock?: boolean } = {}) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [
      defineArrayMember({
        type: 'block',
        styles: [
          { title: 'Normal', value: 'normal' },
          { title: 'Heading', value: 'h2' },
          { title: 'Subheading', value: 'h3' },
          { title: 'Quote', value: 'blockquote' },
        ],
        lists: [
          { title: 'Bulleted list', value: 'bullet' },
          { title: 'Numbered list', value: 'number' },
        ],
        marks: {
          decorators: [
            { title: 'Bold', value: 'strong' },
            { title: 'Italic', value: 'em' },
          ],
          annotations: [
            {
              name: 'link',
              title: 'Link',
              type: 'object',
              fields: [defineField({ name: 'href', title: 'Link', type: 'string', validation: required })],
            },
          ],
        },
      }),
      defineArrayMember({
        type: 'object',
        name: 'divider',
        title: 'Divider',
        fields: [defineField({ name: 'style', type: 'string', hidden: true, initialValue: 'line' })],
        preview: { prepare: () => ({ title: 'Divider' }) },
      }),
      defineArrayMember({
        type: 'image',
        name: 'inlineImage',
        title: 'Photo',
        // Shown whole: the site never crops a photo in text, so there is no crop or hotspot to set.
        options: { hotspot: false },
        fields: [
          defineField({
            name: 'alt',
            title: 'Description of the photo',
            type: 'string',
            description: 'Describe the photo for people who cannot see it.',
            validation: required,
          }),
          defineField({
            name: 'title',
            title: 'Tooltip (optional)',
            type: 'string',
            description: 'Shown when someone hovers over the photo on a page. Blog posts do not show it.',
          }),
          photoCredit(),
        ],
      }),
      defineArrayMember({
        type: 'object',
        name: 'quoteBlock',
        title: 'Quote',
        description: 'One of the reviews, shown in the quote panel style.',
        fields: [sameLanguageRef('testimonial', 'Review', 'testimonial', { required: true })],
        preview: { prepare: () => ({ title: 'Quote' }) },
      }),
      defineArrayMember({
        type: 'object',
        name: 'bookCallBlock',
        title: 'Book a call box',
        description: 'A short line of text with a "book a call" button.',
        // Keystatic's English wording. An initial value cannot see the document's
        // language from inside Portable Text, so French posts start in English too.
        initialValue: {
          text: 'Interested to journey together? Let’s have a conversation.',
          buttonLabel: 'book a call here',
          booking: 'none',
        },
        fields: [
          txt('text', 'Text'),
          str('buttonLabel', 'Button text', {
            description: 'Leave empty for the usual wording: "book a call here", or "prendre rendez-vous" in French.',
          }),
          bookingSelect('booking', 'Booking option', 'Which option is already selected on the Book a call page.'),
        ],
        preview: { select: { title: 'text' } },
      }),
      ...(faqBlock
        ? [
            defineArrayMember({
              type: 'object',
              name: 'faqBlock',
              title: 'FAQ',
              description: 'One of the FAQs: its question and answer.',
              fields: [sameLanguageRef('faq', 'FAQ', 'faq', { required: true })],
              preview: { prepare: () => ({ title: 'FAQ' }) },
            }),
          ]
        : []),
    ],
  });
