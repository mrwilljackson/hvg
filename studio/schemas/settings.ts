import { defineField, defineType } from 'sanity';
import { blogCta, photo, seo, str, txt } from './fields';

const url = (name: string, title: string) => defineField({ name, title, type: 'url' });

const calendly = (title: string, description: string) =>
  defineField({
    name: 'calendly',
    title,
    description,
    type: 'object',
    fields: [
      url('coaching', 'Coaching'),
      url('discovery', 'Discovery call'),
      url('facilitation', 'Facilitation'),
      url('consulting', 'Consulting'),
    ],
  });

const footer = () =>
  defineField({
    name: 'footer',
    title: 'Footer',
    type: 'object',
    fields: [
      str('websiteLabel', 'Website address shown in the footer'),
      str('privacyLabel', 'Privacy link text'),
      str('termsLabel', 'Terms link text'),
      txt('companyDetails', 'Legal notice link text', { description: 'The right-most footer link, to the Legal notice page. Usually the registered company details. Empty shows "legal notice".' }),
    ],
  });

export const settings = defineType({
  name: 'settings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'defaultFabric',
      title: 'Default fabric',
      type: 'reference',
      to: [{ type: 'fabric' }],
      validation: (rule) => rule.required(),
    }),
    calendly('Calendly booking links', 'The Calendly link for each booking option.'),
    txt('bookingFallback', 'Message when a booking link is missing'),
    str('contactEmail', 'Contact email'),
    footer(),
    blogCta(),
    seo(),
    photo('ogImage', 'Image shown when the site is shared on social media', { credit: false }),
  ],
});

export const settingsFr = defineType({
  name: 'settingsFr',
  title: 'French settings',
  type: 'document',
  fields: [
    calendly(
      'French Calendly booking links',
      'Links to French versions of the booking types. Leave one empty to use the English calendar for that option; the booking page then says the calendar is in English.',
    ),
    txt('bookingFallback', 'Message when a booking link is missing'),
    footer(),
    blogCta(),
    seo(),
    str('ogImageAlt', 'Description of the sharing image', {
      description: 'The image itself is chosen in Site settings; this describes it in French.',
    }),
  ],
});
