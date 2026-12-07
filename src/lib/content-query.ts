/**
 * Every document of the site's types, references left as `{ _ref }` (image asset
 * ids already carry their dimensions). Shared by the site's content loader and
 * scripts/sanity/snapshot.ts, so the test fixture is exactly what the site sees.
 */
export const CONTENT_TYPES = [
  'pageHome',
  'pageCoaching',
  'pageBookACall',
  'pageStory',
  'pageFaq',
  'pageReviews',
  'pageConsulting',
  'pageFacilitation',
  'pagePrivacy',
  'pageTerms',
  'pageLegal',
  'settings',
  'settingsFr',
  'faq',
  'testimonial',
  'post',
  'fabric',
] as const;

export const CONTENT_QUERY = `*[_type in [${CONTENT_TYPES.map((t) => `"${t}"`).join(', ')}]] | order(_id)`;
