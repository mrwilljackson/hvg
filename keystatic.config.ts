import { collection, config, fields, singleton } from '@keystatic/core';
import { block } from '@keystatic/core/content-components';
import type { Lang } from './src/lib/i18n';

/*
 * Everything Hannah can edit is defined here. Pages read this content at
 * build time through src/lib/content.ts, so this file is the single source
 * of truth for the shape of the site's content.
 */

// Each page gets its own photo folder; Keystatic names files after the field
// (e.g. intro/photo/image.jpg), so a shared folder would let pages overwrite
// each other's photos.
/*
 * English and French are defined once and registered twice. While pagesFor()
 * or textCollections() builds its definitions (synchronously, as this file
 * loads), `building` says which language they are for: French entries are
 * stored under src/content/fr/, upload photos to French folders, and their
 * quote and FAQ blocks pick from the French lists.
 */
let building: Lang = 'en';
export const inLang = <T>(lang: Lang, make: () => T): T => {
  const previous = building;
  building = lang;
  try {
    return make();
  } finally {
    building = previous;
  }
};
const frFolder = () => (building === 'fr' ? 'fr/' : '');
export const frKey = <K extends string>(name: K) => (building === 'fr' ? (`${name}Fr` as const) : name);
const frLabel = (label: string) => (building === 'fr' ? `${label} (French)` : label);

const photoDir = (folder: string) => ({
  directory: `src/assets/content/${frFolder()}pages/${folder}`,
  publicPath: `/src/assets/content/${frFolder()}pages/${folder}/`,
});

export const BOOKING_SELECT_OPTIONS = [
  { label: 'None (opens on Discovery call)', value: 'none' },
  { label: 'Coaching', value: 'coaching' },
  { label: 'Discovery call', value: 'discovery' },
  { label: 'Facilitation', value: 'facilitation' },
  { label: 'Consulting', value: 'consulting' },
] as const;

const photo = (label: string, folder: string) =>
  fields.object(
    {
      image: fields.image({ label: 'Photo', ...photoDir(folder), validation: { isRequired: true } }),
      alt: fields.text({
        label: 'Description of the photo',
        description: 'Describe the photo for people who cannot see it, e.g. "Hannah smiling at her desk".',
        validation: { isRequired: true },
      }),
      focus: fields.select({
        label: 'Keep this part in view',
        description: 'Which part of the photo must stay visible when it is cropped to fit its frame.',
        options: [
          { label: 'Centre', value: 'center' },
          { label: 'Top', value: 'top' },
          { label: 'Bottom', value: 'bottom' },
          { label: 'Left', value: 'left' },
          { label: 'Right', value: 'right' },
        ],
        defaultValue: 'center',
      }),
    },
    { label },
  );

const button = (label = 'Button') =>
  fields.object(
    {
      label: fields.text({ label: 'Button text', validation: { isRequired: true } }),
      href: fields.text({
        label: 'Link (optional)',
        description: 'Leave empty for a "book a call" button. Otherwise e.g. /faq or /consulting.',
      }),
      booking: fields.select({
        label: 'Booking option',
        description: 'For "book a call" buttons: which option is already selected on the Book a call page.',
        options: [...BOOKING_SELECT_OPTIONS],
        defaultValue: 'none',
      }),
    },
    { label },
  );

const seo = () =>
  fields.object(
    {
      title: fields.text({ label: 'Page title (browser tab and Google)' }),
      description: fields.text({ label: 'Short description for Google', multiline: true }),
    },
    { label: 'Search engines' },
  );

const fabric = () =>
  fields.relationship({
    label: 'Page fabric',
    description: 'Fabric used for this page. Leave empty to use the default from Site settings.',
    collection: 'fabrics',
  });

const showTestimonial = (defaultValue: boolean) =>
  fields.checkbox({ label: 'Show a testimonial on this page', defaultValue });

const page = <S extends Record<string, any>>(label: string, slug: string, schema: S) =>
  singleton({ label: frLabel(label), path: `src/content/${frFolder()}pages/${slug}`, format: { data: 'yaml' }, schema });

/**
 * Body copy with a formatting toolbar (headings, bold, italic, lists, links,
 * quotes, dividers) and inline photos, stored in that page's photo folder.
 */
/**
 * Blocks Hannah can insert between paragraphs (like WordPress shortcodes).
 * Quotes and FAQs are picked from the existing lists, never typed in.
 * Saved as Markdoc tags, e.g. {% quote testimonial="roseline-clarity" /%},
 * and drawn by src/lib/rich-text.ts.
 */
const insertBlocks = (withFaq: boolean) => ({
  quote: block({
    label: 'Quote',
    description: 'One of the testimonials, shown in the quote panel style.',
    schema: {
      testimonial: fields.relationship({ label: 'Testimonial', collection: frKey('testimonials'), validation: { isRequired: true } }),
    },
  }),
  bookCall: block({
    label: 'Book a call box',
    description: 'A short line of text with a "book a call" button.',
    schema: {
      text: fields.text({
        label: 'Text',
        multiline: true,
        defaultValue: building === 'fr' ? 'Envie de cheminer ensemble ? Parlons-en.' : 'Interested to journey together? Let’s have a conversation.',
      }),
      buttonLabel: fields.text({
        label: 'Button text',
        defaultValue: building === 'fr' ? 'prendre rendez-vous' : 'book a call here',
        validation: { isRequired: true },
      }),
      booking: fields.select({
        label: 'Booking option',
        description: 'Which option is already selected on the Book a call page.',
        options: [...BOOKING_SELECT_OPTIONS],
        defaultValue: 'none',
      }),
    },
  }),
  ...(withFaq
    ? {
        faq: block({
          label: 'FAQ',
          description: 'One of the FAQs: its question and answer.',
          schema: { faq: fields.relationship({ label: 'FAQ', collection: frKey('faqs'), validation: { isRequired: true } }) },
        }),
      }
    : {}),
});

const richText = (label: string, folder: string, { faqBlock = true }: { faqBlock?: boolean } = {}) =>
  fields.markdoc.inline({
    label,
    components: insertBlocks(faqBlock),
    options: {
      heading: [2, 3],
      bold: true,
      italic: true,
      link: true,
      unorderedList: true,
      orderedList: true,
      blockquote: true,
      divider: true,
      strikethrough: false,
      code: false,
      codeBlock: false,
      table: false,
      image: {
        ...photoDir(folder),
        schema: {
          alt: fields.text({
            label: 'Description of the photo',
            description: 'Describe the photo for people who cannot see it.',
            validation: { isRequired: true },
          }),
        },
      },
    },
  });

const placeholderPage = <B extends ReturnType<typeof richText>>(
  label: string,
  slug: string,
  { body }: { body: B },
) =>
  page(label, slug, {
    seo: seo(),
    fabric: fabric(),
    showTestimonial: showTestimonial(false),
    heroHeading: fields.text({ label: 'Page heading', validation: { isRequired: true } }),
    body,
  });

/** The box at the end of each blog post and the blog page. */
const blogCta = () =>
  fields.object(
    {
      text: fields.text({ label: 'Text', multiline: true }),
      buttonLabel: fields.text({ label: 'Button text' }),
    },
    { label: 'Book a call box on the blog' },
  );

const card = (label: string) =>
  fields.object(
    {
      heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
      body: fields.text({ label: 'Text', multiline: true }),
      button: button(),
    },
    { label },
  );

export const SLUG_NOTE = (example: string) =>
  building === 'fr'
    ? `Must be exactly the English version's file name, e.g. "${example}", so quote and FAQ blocks find it in both languages. Do not change it.`
    : `Must be unique, e.g. "${example}". Do not change it later: quote and FAQ blocks find it by this name.`;

// French posts sit one folder deeper (src/content/fr/posts), so their photo paths go up one more level
const postImages = () =>
  building === 'fr'
    ? { directory: 'src/assets/content/fr/blog', publicPath: '../../../assets/content/fr/blog/' }
    : { directory: 'src/assets/content/blog', publicPath: '../../assets/content/blog/' };

/** Every page, in the language being built. */
const pagesFor = () => ({
    home: page('Home', 'home', {
      seo: seo(),
      fabric: fabric(),
      showTestimonial: showTestimonial(true),
      heroLine1: fields.text({ label: 'Heading, first line', validation: { isRequired: true } }),
      heroLine2: fields.text({ label: 'Heading, second line' }),
      intro: fields.object(
        {
          photo: photo('Photo', 'home'),
          lead: fields.text({ label: 'Opening paragraph (bold)', multiline: true }),
          body: fields.text({ label: 'Text', multiline: true }),
          button: button(),
        },
        { label: 'Introduction' },
      ),
      benefits: fields.object(
        {
          heading: fields.text({ label: 'Heading' }),
          lines: fields.array(fields.text({ label: 'Line' }), { label: 'Lines', itemLabel: (p) => p.value }),
        },
        { label: '"Benefit from my experiences" section' },
      ),
      cards: fields.array(card('Card'), {
        label: 'Cards below the benefits',
        itemLabel: (p) => p.fields.heading.value,
      }),
      experience: fields.object(
        {
          photo: photo('Photo', 'home'),
          heading: fields.text({ label: 'Heading' }),
          lead: fields.text({ label: 'Opening paragraph (bold)', multiline: true }),
          body: fields.text({ label: 'Text', multiline: true }),
          button: button(),
        },
        { label: 'Field experience section' },
      ),
      services: fields.array(card('Service'), {
        label: 'Consulting and facilitation cards',
        itemLabel: (p) => p.fields.heading.value,
      }),
    }),

    coaching: page('Coaching', 'coaching', {
      seo: seo(),
      fabric: fabric(),
      showTestimonial: showTestimonial(true),
      heroHeading: fields.text({ label: 'Page heading', validation: { isRequired: true } }),
      intro: fields.object(
        {
          photo: photo('Photo', 'coaching'),
          lead: fields.text({ label: 'Opening paragraph (bold)', multiline: true }),
          body: fields.text({ label: 'Text', multiline: true }),
        },
        { label: 'Introduction' },
      ),
      packages: fields.array(
        fields.object({
          heading: fields.text({ label: 'Heading', validation: { isRequired: true } }),
          subheading: fields.text({ label: 'Length, e.g. "6 or 12 months"' }),
          lead: fields.text({ label: 'Opening line (bold)', multiline: true }),
          body: fields.text({ label: 'Text', multiline: true }),
          price: fields.text({ label: 'Price', multiline: true }),
          button: button(),
        }),
        { label: 'Coaching packages', itemLabel: (p) => p.fields.heading.value },
      ),
    }),

    bookACall: page('Book a call', 'book-a-call', {
      seo: seo(),
      fabric: fabric(),
      showTestimonial: showTestimonial(true),
      heroHeading: fields.text({ label: 'Page heading', validation: { isRequired: true } }),
      boxHeading: fields.text({ label: 'Heading inside the booking box' }),
      optionsHeading: fields.text({ label: 'Label above the options' }),
      options: fields.array(
        fields.object({
          option: fields.select({
            label: 'Booking option',
            options: BOOKING_SELECT_OPTIONS.filter((o) => o.value !== 'none'),
            defaultValue: 'discovery',
          }),
          label: fields.text({ label: 'Title', validation: { isRequired: true } }),
          sublabel: fields.text({ label: 'Small text under the title' }),
        }),
        { label: 'Booking options', itemLabel: (p) => p.fields.label.value },
      ),
    }),

    story: placeholderPage('Story', 'story', { body: richText('Text', 'story') }),
    faq: page('FAQ', 'faq', {
      seo: seo(),
      fabric: fabric(),
      showTestimonial: showTestimonial(false),
      heroHeading: fields.text({ label: 'Page heading', validation: { isRequired: true } }),
      intro: richText('Introduction (optional)', 'faq'),
      questions: fields.array(
        fields.relationship({ label: 'Question', collection: frKey('faqs'), validation: { isRequired: true } }),
        {
          label: 'Questions on this page',
          description: 'Pick from the FAQs list (Content → FAQs) and drag to reorder.',
          itemLabel: (p) => p.value ?? 'Choose a question',
        },
      ),
    }),
    consulting: placeholderPage('Consulting', 'consulting', { body: richText('Text', 'consulting') }),
    facilitation: placeholderPage('Facilitation', 'facilitation', { body: richText('Text', 'facilitation') }),
    privacy: placeholderPage('Privacy policy', 'privacy', { body: richText('Text', 'privacy') }),
    terms: placeholderPage('Terms of use', 'terms', { body: richText('Text', 'terms') }),

    reviews: page('Reviews', 'reviews', {
      seo: seo(),
      fabric: fabric(),
      heroHeading: fields.text({ label: 'Page heading', validation: { isRequired: true } }),
      intro: fields.text({ label: 'Introduction', multiline: true }),
    }),
});

/** FAQs, testimonials and posts: the same in both languages, apart from two French-only fields. */
const textCollections = () => ({
    faqs: collection({
      label: frLabel('FAQs'),
      path: `src/content/${frFolder()}faqs/*`,
      slugField: 'question',
      format: { data: 'yaml' },
      schema: {
        question: fields.slug({
          name: { label: 'Question', validation: { isRequired: true } },
          slug: { label: 'File name', description: SLUG_NOTE('how-do-i-book') },
        }),
        answer: richText('Answer', 'faqs', { faqBlock: false }),
      },
    }),

    testimonials: collection({
      label: frLabel('Testimonials'),
      path: `src/content/${frFolder()}testimonials/*`,
      slugField: 'name',
      format: { data: 'yaml' },
      columns: ['quote'],
      schema: {
        name: fields.slug({
          name: { label: 'Name', validation: { isRequired: true } },
          slug: { label: 'File name', description: SLUG_NOTE('roseline-clarity') },
        }),
        role: fields.text({ label: 'Role and organisation' }),
        quote: fields.text({ label: 'Quote', multiline: true, validation: { isRequired: true } }),
        homeFeature: fields.checkbox({
          label: 'Home page feature',
          description: 'The home page shows one of the ticked quotes at random.',
        }),
        reviewsPage: fields.checkbox({
          label: 'Reviews page',
          description: 'Ticked quotes are listed on the Reviews page.',
        }),
        ...(building === 'fr'
          ? {
              translated: fields.checkbox({
                label: 'Translated from English (not yet checked with the client)',
                description: 'While ticked, the quote shows "Traduit de l\'anglais". Untick once the client has seen the French wording.',
              }),
            }
          : {}),
      },
    }),

    posts: collection({
      label: frLabel('Blog posts'),
      path: `src/content/${frFolder()}posts/*`,
      slugField: 'title',
      entryLayout: 'content',
      format: { contentField: 'content' },
      columns: ['date'],
      schema: {
        title: fields.slug({ name: { label: 'Title', validation: { isRequired: true } } }),
        date: fields.date({
          label: 'Date',
          description: 'Posts dated in the future appear the next time the site is rebuilt, not automatically on that date.',
          defaultValue: { kind: 'today' },
          validation: { isRequired: true },
        }),
        ...(building === 'fr'
          ? {
              translationOf: fields.relationship({
                label: 'English version of this post',
                description: 'The language switch on this post goes to its English version, and back.',
                collection: 'posts',
              }),
            }
          : {}),
        summary: fields.text({ label: 'Summary (shown on the blog page)', multiline: true }),
        cover: fields.object(
          {
            image: fields.image({
              label: 'Cover photo',
              ...postImages(),
            }),
            alt: fields.text({
              label: 'Description of the photo',
              description: 'For people using screen readers. Leave empty if there is no photo.',
            }),
          },
          {
            label: 'Cover photo (optional)',
            description: 'Without a photo, the post shows no picture at the top, and the blog page shows the fabric pattern in its place.',
          },
        ),
        draft: fields.checkbox({
          label: 'Draft',
          description: 'Drafts are not shown on the website.',
          defaultValue: true,
        }),
        content: fields.markdoc({
          label: 'Post',
          components: insertBlocks(true),
          options: {
            image: postImages(),
          },
        }),
      },
    }),
});

const en = { pages: pagesFor(), text: textCollections() };
const fr = inLang('fr', () => ({ pages: pagesFor(), text: textCollections() }));

export default config({
  storage: { kind: 'local' },
  ui: {
    brand: { name: 'Hannah Gibbin' },
    navigation: {
      'English pages': ['home', 'coaching', 'bookACall', 'story', 'faq', 'reviews', 'consulting', 'facilitation', 'privacy', 'terms'],
      'English content': ['posts', 'testimonials', 'faqs'],
      'French pages': ['homeFr', 'coachingFr', 'bookACallFr', 'storyFr', 'faqFr', 'reviewsFr', 'consultingFr', 'facilitationFr', 'privacyFr', 'termsFr'],
      'French content': ['postsFr', 'testimonialsFr', 'faqsFr'],
      Settings: ['settings', 'settingsFr', 'fabrics'],
    },
  },
  singletons: {
    settings: singleton({
      label: 'Site settings',
      path: 'src/content/settings',
      format: { data: 'yaml' },
      schema: {
        defaultFabric: fields.relationship({ label: 'Default fabric', collection: 'fabrics', validation: { isRequired: true } }),
        calendly: fields.object(
          {
            coaching: fields.url({ label: 'Coaching' }),
            discovery: fields.url({ label: 'Discovery call' }),
            facilitation: fields.url({ label: 'Facilitation' }),
            consulting: fields.url({ label: 'Consulting' }),
          },
          { label: 'Calendly booking links', description: 'The Calendly link for each booking option.' },
        ),
        bookingFallback: fields.text({
          label: 'Message when a booking link is missing',
          multiline: true,
        }),
        contactEmail: fields.text({ label: 'Contact email' }),
        footer: fields.object(
          {
            websiteLabel: fields.text({ label: 'Website address shown in the footer' }),
            privacyLabel: fields.text({ label: 'Privacy link text' }),
            termsLabel: fields.text({ label: 'Terms link text' }),
            companyDetails: fields.text({ label: 'Registered company details', multiline: true }),
          },
          { label: 'Footer' },
        ),
        blogCta: blogCta(),
        seo: seo(),
        ogImage: photo('Image shown when the site is shared on social media', 'settings'),
      },
    }),
    settingsFr: singleton({
      label: 'French settings',
      path: 'src/content/fr/settings',
      format: { data: 'yaml' },
      schema: {
        calendly: fields.object(
          {
            coaching: fields.url({ label: 'Coaching' }),
            discovery: fields.url({ label: 'Discovery call' }),
            facilitation: fields.url({ label: 'Facilitation' }),
            consulting: fields.url({ label: 'Consulting' }),
          },
          {
            label: 'French Calendly booking links',
            description: 'Links to French versions of the booking types. Leave one empty to use the English calendar for that option; the booking page then says the calendar is in English.',
          },
        ),
        bookingFallback: fields.text({ label: 'Message when a booking link is missing', multiline: true }),
        footer: fields.object(
          {
            websiteLabel: fields.text({ label: 'Website address shown in the footer' }),
            privacyLabel: fields.text({ label: 'Privacy link text' }),
            termsLabel: fields.text({ label: 'Terms link text' }),
            companyDetails: fields.text({ label: 'Registered company details', multiline: true }),
          },
          { label: 'Footer' },
        ),
        blogCta: blogCta(),
        seo: seo(),
        ogImageAlt: fields.text({
          label: 'Description of the sharing image',
          description: 'The image itself is chosen in Site settings; this describes it in French.',
        }),
      },
    }),

    ...en.pages,
    homeFr: fr.pages.home,
    coachingFr: fr.pages.coaching,
    bookACallFr: fr.pages.bookACall,
    storyFr: fr.pages.story,
    faqFr: fr.pages.faq,
    reviewsFr: fr.pages.reviews,
    consultingFr: fr.pages.consulting,
    facilitationFr: fr.pages.facilitation,
    privacyFr: fr.pages.privacy,
    termsFr: fr.pages.terms,
  },

  collections: {
    faqs: en.text.faqs,
    testimonials: en.text.testimonials,
    posts: en.text.posts,
    faqsFr: fr.text.faqs,
    testimonialsFr: fr.text.testimonials,
    postsFr: fr.text.posts,
    fabrics: collection({
      label: 'Fabrics',
      path: 'src/content/fabrics/*',
      slugField: 'name',
      format: { data: 'yaml' },
      schema: {
        name: fields.slug({ name: { label: 'Name', validation: { isRequired: true } } }),
        tile: fields.image({
          label: 'Seamless tile (PNG, about 1200 × 1200)',
          directory: 'src/assets/fabrics',
          publicPath: '/src/assets/fabrics/',
          validation: { isRequired: true },
        }),
      },
    }),

  },
});
