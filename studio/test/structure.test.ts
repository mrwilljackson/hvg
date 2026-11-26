import { describe, expect, it } from 'vitest';
import { getTemplates } from '../templates';
import { MENU, structure } from '../structure';

const KEYS = ['home', 'coaching', 'bookACall', 'story', 'faq', 'reviews', 'consulting', 'facilitation', 'privacy', 'terms'];
const group = (title: string) => MENU.find((g) => g.title === title)!;

describe('Studio menu', () => {
  it('has the five groups in Keystatic order', () => {
    expect(MENU.map((g) => g.title)).toEqual(['English pages', 'English content', 'French pages', 'French content', 'Settings']);
  });

  it('lists the ten pages per language with singleton ids', () => {
    for (const [title, lang] of [['English pages', 'en'], ['French pages', 'fr']] as const) {
      const items = group(title).items;
      expect(items.map((i) => (i.kind === 'document' ? i.id : null))).toEqual(KEYS.map((k) => `page-${k}-${lang}`));
    }
  });

  it('lists per-language content with a language filter and template', () => {
    for (const [title, lang] of [['English content', 'en'], ['French content', 'fr']] as const) {
      const items = group(title).items;
      expect(items.map((i) => (i.kind === 'list' ? i.type : null))).toEqual(['faq', 'testimonial', 'post']);
      for (const i of items) {
        if (i.kind !== 'list') throw new Error('expected list');
        expect(i.filter).toBe('_type == $t && language == "' + lang + '"');
        expect(i.params).toEqual({ t: i.type });
        expect(i.template).toBe(`${i.type}-${lang}`);
      }
    }
  });

  it('puts settings and fabrics under Settings, fabrics nowhere else', () => {
    const items = group('Settings').items;
    expect(items.map((i) => (i.kind === 'document' ? i.id : i.type))).toEqual(['settings', 'settingsFr', 'fabric']);
    const elsewhere = MENU.filter((g) => g.title !== 'Settings').flatMap((g) => g.items);
    expect(elsewhere.some((i) => i.kind === 'list' && i.type === 'fabric')).toBe(false);
  });

  it('builds and serializes with the real structure builder', async () => {
    const { createStructureBuilder } = await import('sanity/structure');
    const { createSchema } = await import('sanity');
    const { schemaTypes } = await import('../schemas');
    // A stub source: real schema, no network (resolveConfig would call the Sanity API).
    const source = {
      schema: createSchema({ name: 'default', types: schemaTypes }),
      document: { resolveNewDocumentOptions: () => [] },
      getClient: () => ({}),
      templates: getTemplates(),
      i18n: { t: (k: string) => k },
    } as never;
    const S = createStructureBuilder({ source } as never);
    const root = structure(S, {} as never) as { serialize: (o?: unknown) => { items: { title: string }[] } };
    const out = root.serialize({ path: [], index: 0 });
    expect(out.items.map((i) => i.title)).toEqual(MENU.map((g) => g.title));
  });
});

describe('language templates', () => {
  it('presets language on faq, testimonial and post', () => {
    const t = getTemplates();
    for (const type of ['faq', 'testimonial', 'post']) {
      for (const lang of ['en', 'fr']) {
        const found = t.find((x) => x.id === `${type}-${lang}`);
        expect(found).toMatchObject({ schemaType: type, value: { language: lang } });
      }
    }
  });
});
