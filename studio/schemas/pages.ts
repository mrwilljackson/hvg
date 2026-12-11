import { defineArrayMember, defineField, defineType } from 'sanity';
import { BOOKING_SELECT_OPTIONS } from '../shared/booking';
import { button, card, fabricRef, language, languageFilter, photo, richText, seo, showTestimonial, str, txt } from './fields';

/** Every page, English and French alike: one document per language, same type. */
export const PAGE_TYPES = {
  home: 'pageHome',
  coaching: 'pageCoaching',
  bookACall: 'pageBookACall',
  story: 'pageStory',
  faq: 'pageFaq',
  reviews: 'pageReviews',
  consulting: 'pageConsulting',
  facilitation: 'pageFacilitation',
  privacy: 'pagePrivacy',
  terms: 'pageTerms',
  legal: 'pageLegal',
} as const;
export type PageKey = keyof typeof PAGE_TYPES;

const page = (key: PageKey, title: string, fields: ReturnType<typeof defineField>[]) =>
  defineType({ name: PAGE_TYPES[key], title, type: 'document', fields: [language(), ...fields] });

const heading = () => str('heroHeading', 'Page heading', { required: true });
const lead = () => txt('lead', 'Opening paragraph (bold)');
const body = () => txt('body', 'Text');

const itemsOf = (name: string, title: string, member: ReturnType<typeof defineArrayMember>, description?: string) =>
  defineField({ name, title, type: 'array', of: [member], ...(description ? { description } : {}) });

const placeholder = (key: PageKey, title: string) =>
  page(key, title, [seo(), fabricRef(), showTestimonial(false), heading(), richText('body', 'Text')]);

const obj = (name: string, title: string, fields: ReturnType<typeof defineField>[]) =>
  defineField({ name, title, type: 'object', fields });

export const pageTypes = [
  page('home', 'Home', [
    seo(),
    fabricRef(),
    showTestimonial(true),
    str('heroLine1', 'Heading, first line', { required: true }),
    str('heroLine2', 'Heading, second line'),
    obj('intro', 'Introduction', [photo('photo', 'Photo'), lead(), body(), button()]),
    obj('experience', 'Field experience section', [photo('photo', 'Photo'), str('heading', 'Heading'), lead(), body(), button()]),
    itemsOf('cards', 'Cards under the field experience section', card('Card')),
    itemsOf('services', 'Consulting and facilitation cards', card('Service')),
    obj('benefits', 'Latest blog posts section', [
      str('heading', 'Heading', { description: 'Shown above a box listing the three newest blog posts, which the site fills in by itself.' }),
    ]),
  ]),

  page('coaching', 'Coaching', [
    seo(),
    fabricRef(),
    showTestimonial(true),
    heading(),
    obj('intro', 'Introduction', [photo('photo', 'Photo'), lead(), body()]),
    itemsOf(
      'packages',
      'Coaching packages',
      defineArrayMember({
        type: 'object',
        title: 'Package',
        fields: [
          str('heading', 'Heading', { required: true }),
          str('subheading', 'Length, e.g. "6 or 12 months"'),
          txt('lead', 'Opening line (bold)'),
          body(),
          txt('price', 'Price'),
          button(),
        ],
        preview: { select: { title: 'heading' } },
      }),
    ),
  ]),

  page('bookACall', 'Book a call', [
    seo(),
    fabricRef(),
    showTestimonial(true),
    heading(),
    str('boxHeading', 'Heading inside the booking box'),
    str('optionsHeading', 'Label above the options'),
    itemsOf(
      'options',
      'Booking options',
      defineArrayMember({
        type: 'object',
        title: 'Booking option',
        fields: [
          defineField({
            name: 'option',
            title: 'Booking option',
            type: 'string',
            options: { list: BOOKING_SELECT_OPTIONS.filter((o) => o.value !== 'none').map((o) => ({ ...o })) },
            initialValue: 'discovery',
          }),
          str('label', 'Title', { required: true }),
          str('sublabel', 'Small text under the title'),
        ],
        preview: { select: { title: 'label' } },
      }),
    ),
  ]),

  placeholder('story', 'Story'),

  page('faq', 'FAQ', [
    seo(),
    fabricRef(),
    showTestimonial(false),
    heading(),
    richText('intro', 'Introduction (optional)'),
    itemsOf(
      'questions',
      'Questions on this page',
      defineArrayMember({
        type: 'reference',
        title: 'Question',
        to: [{ type: 'faq' }],
        // Picked from the list, never made here (see sameLanguageRef).
        options: { filter: languageFilter, disableNew: true },
      }),
      'Pick from the FAQs list (Content → FAQs) and drag to reorder.',
    ),
  ]),

  placeholder('consulting', 'Consulting'),
  placeholder('facilitation', 'Facilitation'),
  placeholder('privacy', 'Privacy policy'),
  placeholder('terms', 'Terms of use'),
  placeholder('legal', 'Legal notice'),

  page('reviews', 'Reviews', [seo(), fabricRef(), heading(), txt('intro', 'Introduction')]),
];
