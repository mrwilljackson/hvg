import { defineField, defineType } from 'sanity';
import { blogCta, photo, seo, str, txt } from './fields';

const CAL_LINK = /^https:\/\/(www\.|app\.)?cal\.com\/[^/?#\s]+/;

/** A booking link must be a Cal.com event link, so the site can show its calendar. */
export function calComLink(value: string | undefined): true | string {
  if (!value || CAL_LINK.test(value.trim())) return true;
  return 'Paste the Cal.com link for this booking type, like https://cal.com/your-name/discovery-call';
}

const link = (name: string, title: string) =>
  defineField({ name, title, type: 'url', validation: (rule) => rule.custom(calComLink) });

const booking = (title: string, description: string) =>
  defineField({
    name: 'booking',
    title,
    description,
    type: 'object',
    fields: [
      link('coaching', 'Coaching'),
      link('discovery', 'Discovery call'),
      link('facilitation', 'Facilitation'),
      link('consulting', 'Consulting'),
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
    booking(
      'Cal.com booking links',
      "The Cal.com link for each booking option, from the event type's Copy link button. Leave one empty to show the message below instead of a calendar.",
    ),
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
    booking(
      'French Cal.com booking links',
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
