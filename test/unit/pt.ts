import type { PortableTextBlock } from '@portabletext/types';

/** Small builders for Portable Text test inputs, in the shape the migration writes. */
let n = 0;
const key = () => `t${++n}`;

type Mark = string;
export const span = (text: string, marks: Mark[] = []) => ({ _type: 'span', _key: key(), text, marks });
export const block = (
  children: ReturnType<typeof span>[] | string,
  extra: { style?: string; listItem?: string; level?: number; markDefs?: { _type: 'link'; _key: string; href: string }[] } = {},
): PortableTextBlock => ({
  _type: 'block',
  _key: key(),
  style: 'normal',
  markDefs: [],
  ...extra,
  children: typeof children === 'string' ? [span(children)] : children,
});
export const heading = (level: 2 | 3, text: string) => block(text, { style: `h${level}` });
export const ref = (id: string) => ({ _type: 'reference', _ref: id });
export const quoteBlock = (id: string) => ({ _type: 'quoteBlock', _key: key(), testimonial: ref(id) }) as unknown as PortableTextBlock;
export const faqBlock = (id: string) => ({ _type: 'faqBlock', _key: key(), faq: ref(id) }) as unknown as PortableTextBlock;
export const bookCallBlock = (attrs: { text?: string; buttonLabel?: string; booking?: string }) =>
  ({ _type: 'bookCallBlock', _key: key(), ...attrs }) as unknown as PortableTextBlock;
export const divider = () => ({ _type: 'divider', _key: key() }) as unknown as PortableTextBlock;
export const inlineImage = (assetId: string, alt: string, title?: string, credit?: string) =>
  ({ _type: 'inlineImage', _key: key(), asset: ref(assetId), alt, ...(title ? { title } : {}), ...(credit !== undefined ? { credit } : {}) }) as unknown as PortableTextBlock;
