import { describe, expect, it } from 'vitest';
import { getTemplates } from '../templates';
import { MENU, structure, testimonialViews } from '../structure';

const KEYS = ['home', 'coaching', 'bookACall', 'story', 'faq', 'reviews', 'consulting', 'facilitation', 'privacy', 'terms', 'legal'];
const DEFAULTS = ['faq', 'testimonial', 'post', 'fabric'].map((t) => ({ id: t, title: t, schemaType: t, value: {} }));
const group = (title: string) => MENU.find((g) => g.title === title)!;

describe('Studio menu', () => {
  it('has the five groups in Keystatic order', () => {
    expect(MENU.map((g) => g.title)).toEqual(['English pages', 'English content', 'French pages', 'French content', 'Settings']);
  });

  it('lists the eleven pages per language with singleton ids', () => {
    for (const [title, lang] of [['English pages', 'en'], ['French pages', 'fr']] as const) {
      const items = group(title).items;
      expect(items.map((i) => (i.kind === 'document' ? i.id : null))).toEqual(KEYS.map((k) => `page-${k}-${lang}`));
    }
  });

  it('lists per-language content with a language filter and template', () => {
    for (const [title, lang] of [['English content', 'en'], ['French content', 'fr']] as const) {
      const items = group(title).items;
      expect(items.map((i) => (i.kind === 'list' || i.kind === 'testimonials' ? i.type : null))).toEqual(['faq', 'testimonial', 'post']);
      for (const i of items) {
        if (i.kind === 'testimonials') continue;
        if (i.kind !== 'list') throw new Error('expected list');
        expect(i.filter).toBe('_type == $t && language == "' + lang + '"');
        expect(i.params).toEqual({ t: i.type });
        expect(i.template).toBe(`${i.type}-${lang}`);
      }
    }
  });

  it('splits testimonials into where they show, in each language', () => {
    for (const lang of ['en', 'fr'] as const) {
      const views = testimonialViews(lang);
      expect(views.map((v) => v.title)).toEqual(['On the reviews page', 'On the home page', 'Not on home or reviews', 'All testimonials']);
      expect(views.map((v) => v.orderable)).toEqual([true, true, true, false]);
      for (const v of views) expect(v.filter.startsWith(`language == "${lang}"`)).toBe(true);
      expect(views[0].filter).toContain('reviewsPage == true');
      expect(views[1].filter).toContain('homeFeature == true');
      expect(views[2].filter).toContain('homeFeature != true && reviewsPage != true');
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
      templates: getTemplates(DEFAULTS),
      i18n: { t: (k: string) => k },
    } as never;
    const S = createStructureBuilder({ source } as never);
    const root = structure(S, { schema: (source as any).schema, getClient: () => ({}) } as never) as { serialize: (o?: unknown) => { items: { title: string }[] } };
    const out = root.serialize({ path: [], index: 0 }) as any;
    expect(out.items.map((i: any) => i.title)).toEqual(MENU.map((g) => g.title));
    const child = (item: any, _i: number) => item.child;
    const listOf = (title: string) => child(out.items.find((i: any) => i.title === title), 0);

    const settings = listOf('Settings');
    const fabrics = settings.items.find((i: any) => i.title === 'Fabrics');
    const fabricList = child(fabrics, 2);
    const fl: any = (await fabricList('fabric', { parent: settings, index: 2, id: 'fabric' } as never)).serialize({ path: [], index: 0 });
    expect(fl.type).toBe('documentList');
    expect(fl.options.params).toEqual({ type: 'fabric' });

    const en = listOf('English content');
    const faqs = child(en.items[0], 0);
    expect(faqs.options.filter).toBe('_type == $t && language == "en"');
    expect(faqs.initialValueTemplates.map((t: any) => t.templateId)).toEqual(['faq-en']);

    const testimonials = child(en.items[1], 1);
    expect(testimonials.items.map((i: any) => i.title)).toEqual(['On the reviews page', 'On the home page', 'Not on home or reviews', 'All testimonials']);
    const all = child(testimonials.items[3], 3);
    expect(all.options.filter).toBe('_type == "testimonial" && language == "en"');
    expect(all.initialValueTemplates.map((t: any) => t.templateId)).toEqual(['testimonial-en']);
  });
});

describe('language templates', () => {
  it('keeps the default fabric template so Fabrics can still create documents', () => {
    expect(getTemplates(DEFAULTS).some((t) => t.schemaType === 'fabric')).toBe(true);
    expect(getTemplates(DEFAULTS).some((t) => t.id === 'faq')).toBe(false);
  });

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
