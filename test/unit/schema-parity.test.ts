import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import keystatic, { BOOKING_SELECT_OPTIONS } from '../../keystatic.config';

/*
 * The Studio is its own package with its own node_modules, which the site's
 * install does not fetch. Fail loudly, with the fix, rather than skipping or
 * dying on a module-resolution error from inside studio/schemas.
 */
if (!existsSync(new URL('../../studio/node_modules/sanity', import.meta.url))) {
  throw new Error(
    'schema-parity needs the Studio dependencies, which are not installed. Run `cd studio && npm ci`, then run the tests again.',
  );
}
const { schemaTypes } = await import('../../studio/schemas');
const { PAGE_TYPES } = await import('../../studio/schemas/pages');
const { BOOKING_SELECT_OPTIONS: STUDIO_BOOKING } = await import('../../studio/shared/booking');

/*
 * The Sanity schemas must carry every field Keystatic has, while both exist.
 * Written-out differences:
 *  - `draft` is dropped (Sanity's own draft and publish replaces it).
 *  - `language` is added to pages and to FAQs, testimonials and posts.
 *  - Keystatic's fields.slug (name + slug) becomes two fields: <name> and `slug`.
 *  - A Keystatic photo ({ image, alt, focus }) is one Sanity image with an `alt`
 *    field; its `focus` is replaced by the image hotspot.
 *  - French-only Keystatic fields (`translationOf`, `translated`) live on the one
 *    Sanity type, hidden for English, so Sanity is compared with the French version.
 */
type Tree = { [name: string]: Tree };

const ksTree = (fieldsMap: Record<string, any>, slugField?: string): Tree => {
  const out: Tree = {};
  for (const [name, f] of Object.entries(fieldsMap)) {
    if (name === 'draft') continue;
    if (name === slugField) {
      out[name] = {};
      out.slug = {};
    } else if (f.kind === 'object') {
      const keys = Object.keys(f.fields).sort().join(',');
      out[name] = keys === 'alt,focus,image' ? { alt: {} } : ksTree(f.fields);
    } else if (f.kind === 'array') {
      out[name] = f.element.kind === 'object' ? ksTree(f.element.fields) : {};
    } else out[name] = {};
  }
  return out;
};

const sanityTree = (fieldList: any[]): Tree => {
  const out: Tree = {};
  for (const f of fieldList) {
    if (f.name === 'language') continue;
    if (f.type === 'object' || f.type === 'image') out[f.name] = sanityTree(f.fields ?? []);
    else if (f.type === 'array') {
      const richText = f.of.some((m: any) => m.type === 'block');
      const objects = f.of.filter((m: any) => m.type === 'object');
      out[f.name] = richText || !objects.length ? {} : sanityTree(objects[0].fields);
    } else out[f.name] = {};
  }
  return out;
};

const sanityType = (name: string) => (schemaTypes as any[]).find((t) => t.name === name);
const check = (sanityName: string, ksFields: Record<string, any>, slugField?: string) =>
  expect(sanityTree(sanityType(sanityName).fields)).toEqual(ksTree(ksFields, slugField));

describe('Sanity schemas match the Keystatic config', () => {
  const singletons = keystatic.singletons as Record<string, any>;
  const collections = keystatic.collections as Record<string, any>;

  for (const [key, type] of Object.entries(PAGE_TYPES)) {
    it(`page ${key}`, () => {
      check(type, singletons[key].schema);
      check(type, singletons[`${key}Fr`].schema);
    });
  }

  it('settings and French settings', () => {
    check('settings', singletons.settings.schema);
    check('settingsFr', singletons.settingsFr.schema);
  });

  it('faqs, testimonials, posts and fabrics', () => {
    for (const [type, key] of [['faq', 'faqsFr'], ['testimonial', 'testimonialsFr'], ['post', 'postsFr'], ['fabric', 'fabrics']])
      check(type, collections[key].schema, collections[key].slugField);
  });

  it('the French-only fields are the only ones the English collections lack', () => {
    const extra = (en: string, fr: string) =>
      Object.keys(collections[fr].schema).filter((k) => !(k in collections[en].schema));
    expect(extra('faqs', 'faqsFr')).toEqual([]);
    expect(extra('testimonials', 'testimonialsFr')).toEqual(['translated']);
    expect(extra('posts', 'postsFr')).toEqual(['translationOf']);
  });

  it('has the same booking options and labels', () => {
    expect(STUDIO_BOOKING.map((o) => [o.title, o.value])).toEqual(BOOKING_SELECT_OPTIONS.map((o) => [o.label, o.value]));
  });

  it('language is on pages and content, not settings or fabrics', () => {
    for (const type of [...Object.values(PAGE_TYPES), 'faq', 'testimonial', 'post'])
      expect(sanityType(type).fields.map((f: any) => f.name)).toContain('language');
    for (const type of ['settings', 'settingsFr', 'fabric'])
      expect(sanityType(type).fields.map((f: any) => f.name)).not.toContain('language');
  });
});
