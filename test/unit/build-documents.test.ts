import path from 'node:path';
import Markdoc from '@markdoc/markdoc';
import { describe, expect, it } from 'vitest';
import { buildDocuments, type KeystaticContent } from '../../scripts/sanity/build-documents';

const { PAGE_TYPES } = await import('../../studio/schemas/pages');
const KEYS = Object.keys(PAGE_TYPES);

const md = (src: string) => ({ node: Markdoc.parse(src) });
const photo = (file: string, focus = 'center') => ({ image: `/src/assets/content/pages/home/${file}`, alt: `alt ${file}`, focus });

function content(): KeystaticContent {
  const pages = (lang: string) =>
    Object.fromEntries(
      KEYS.map((key) => [key, { heroHeading: `${key} ${lang}`, fabric: null, showTestimonial: false }]),
    ) as any;
  const en = pages('en');
  const fr = pages('fr');
  en.home.intro = { photo: photo('top.jpg', 'top'), lead: 'l', body: 'b', button: { label: 'go', href: '', booking: 'none' } };
  en.home.experience = { photo: photo('bottom.jpg', 'bottom'), heading: 'h' };
  en.home.cards = [{ heading: 'one' }, { heading: 'two' }];
  en.home.fabric = 'kente';
  fr.home.intro = { photo: photo('left.jpg', 'left') };
  fr.home.experience = { photo: photo('right.jpg', 'right') };
  fr.home.cards = [];
  en.faq.questions = ['q1'];
  en.faq.intro = md('Hello\n\n{% quote testimonial="ann" /%}');
  fr.faq.questions = ['q1'];
  en.story.body = md('![Map](/src/assets/content/pages/home/top.jpg)');
  return {
    pages: { en, fr },
    settings: {
      defaultFabric: 'kente',
      calendly: { coaching: null, discovery: 'https://x' },
      ogImage: photo('og.jpg'),
    },
    settingsFr: { ogImageAlt: 'fr alt' },
    faqs: {
      en: [{ slug: 'q1', entry: { question: 'Q?', answer: md('A **bold** answer') } }],
      fr: [{ slug: 'q1', entry: { question: 'Q ?', answer: md('Une réponse') } }],
    },
    testimonials: {
      en: [{ slug: 'ann', entry: { name: 'Ann', quote: 'q', homeFeature: false, reviewsPage: false } }],
      fr: [{ slug: 'ann', entry: { name: 'Ann', quote: 'q', homeFeature: false, reviewsPage: false, translated: true } }],
    },
    posts: {
      en: [
        {
          slug: 'hello',
          entry: {
            title: 'Hello',
            date: '2026-01-01',
            summary: 's',
            cover: { image: '../../assets/content/blog/hello/cover.jpg', alt: 'cover' },
            draft: false,
            content: md('![Pic](../../assets/content/blog/hello/pic.jpg)\n\n{% faq faq="q1" /%}'),
          },
        },
        { slug: 'wip', entry: { title: 'WIP', date: '2026-02-01', cover: { image: null, alt: '' }, draft: true, content: md('draft text') } },
      ],
      fr: [
        {
          slug: 'bonjour',
          entry: {
            title: 'Bonjour',
            date: '2026-01-01',
            translationOf: 'hello',
            cover: { image: null, alt: '' },
            draft: false,
            content: md('![Pic](../../../assets/content/fr/blog/hello/pic.jpg)'),
          },
        },
      ],
    },
    fabrics: [{ slug: 'kente', entry: { name: 'Kente', tile: '/src/assets/fabrics/kente/tile.jpeg' } }],
  };
}

const fakeUpload = () => {
  const calls: string[] = [];
  return { calls, upload: async (p: string) => (calls.push(p), `image-${path.basename(p)}`) };
};
const build = async (c = content()) => {
  const { calls, upload } = fakeUpload();
  const docs = await buildDocuments(c, upload);
  return { docs, calls, byId: (id: string) => docs.find((d) => d._id === id) as any };
};

describe('buildDocuments', () => {
  it('yields an English and a French document per page, typed from PAGE_TYPES', async () => {
    const { byId } = await build();
    for (const [key, type] of Object.entries(PAGE_TYPES)) {
      expect(byId(`page-${key}-en`)).toMatchObject({ _type: type, language: 'en', heroHeading: `${key} en` });
      expect(byId(`page-${key}-fr`)).toMatchObject({ _type: type, language: 'fr', heroHeading: `${key} fr` });
    }
  });

  it('maps each focus to a full hotspot on an image with its asset and alt', async () => {
    const { byId } = await build();
    const hot = (x: number, y: number) => ({ _type: 'sanity.imageHotspot', x, y, width: 1, height: 1 });
    expect(byId('page-home-en').intro.photo).toEqual({
      _type: 'image',
      asset: { _type: 'reference', _ref: 'image-top.jpg' },
      alt: 'alt top.jpg',
      hotspot: hot(0.5, 0),
    });
    expect(byId('page-home-en').experience.photo.hotspot).toEqual(hot(0.5, 1));
    expect(byId('page-home-fr').intro.photo.hotspot).toEqual(hot(0, 0.5));
    expect(byId('page-home-fr').experience.photo.hotspot).toEqual(hot(1, 0.5));
    expect(byId('settings').ogImage.hotspot).toEqual(hot(0.5, 0.5));
  });

  it('keeps `translated` on a French testimonial', async () => {
    const { byId } = await build();
    expect(byId('testimonial-fr-ann')).toMatchObject({ language: 'fr', translated: true, slug: { current: 'ann' } });
    expect(byId('testimonial-en-ann').translated).toBeUndefined();
  });

  it('points a French post at its English twin', async () => {
    const { byId } = await build();
    expect(byId('post-fr-bonjour').translationOf).toEqual({ _type: 'reference', _ref: 'post-en-hello' });
  });

  it('makes translationOf weak when the English twin is only a draft, and refuses an unknown twin', async () => {
    const c = content();
    c.posts.fr.push({
      slug: 'brouillon',
      entry: { title: 'B', date: '2026-03-01', translationOf: 'wip', cover: { image: null, alt: '' }, draft: true, content: md('x') },
    });
    const { byId } = await build(c);
    expect(byId('drafts.post-fr-brouillon').translationOf).toEqual({
      _type: 'reference',
      _ref: 'post-en-wip',
      _weak: true,
      _strengthenOnPublish: { type: 'post' },
    });
    expect(byId('post-fr-bonjour').translationOf).toEqual({ _type: 'reference', _ref: 'post-en-hello' });
    const d = content();
    d.posts.fr[0].entry.translationOf = 'nope';
    await expect(build(d)).rejects.toThrow('post-fr-bonjour: translationOf "nope" is not an English post');
  });

  it('points settings and pages at fabrics, and leaves a missing fabric out', async () => {
    const { byId } = await build();
    expect(byId('settings').defaultFabric).toEqual({ _type: 'reference', _ref: 'fabric-kente' });
    expect(byId('page-home-en').fabric).toEqual({ _type: 'reference', _ref: 'fabric-kente' });
    expect('fabric' in byId('page-home-fr')).toBe(false);
    expect(byId('fabric-kente')).toMatchObject({ name: 'Kente', tile: { asset: { _ref: 'image-tile.jpeg' } } });
  });

  it('puts a draft post under drafts. and no document carries `draft`', async () => {
    const { docs, byId } = await build();
    expect(byId('drafts.post-en-wip')).toMatchObject({ _type: 'post', title: 'WIP' });
    expect(byId('post-en-wip')).toBeUndefined();
    expect(byId('post-en-hello')).toBeDefined();
    expect(docs.filter((d) => d._id.startsWith('drafts.')).map((d) => d._id)).toEqual(['drafts.post-en-wip']);
    expect(docs.some((d) => 'draft' in d)).toBe(false);
  });

  it('omits null values, keys list items and refs FAQ pages by language', async () => {
    const { byId } = await build();
    expect(byId('settings').calendly).toEqual({ discovery: 'https://x' });
    expect(byId('page-home-en').cards).toEqual([
      { _key: 'item-0', heading: 'one' },
      { _key: 'item-1', heading: 'two' },
    ]);
    expect(byId('page-faq-fr').questions).toEqual([{ _type: 'reference', _ref: 'faq-fr-q1', _key: 'item-0' }]);
    expect(byId('post-fr-bonjour').cover).toBeUndefined();
    expect(byId('post-en-hello').cover).toEqual({ image: { _type: 'image', asset: { _type: 'reference', _ref: 'image-cover.jpg' } }, alt: 'cover' });
  });

  it('resolves rich text refs to same-language ids and post images against the post folder', async () => {
    const { byId, calls } = await build();
    const quote = byId('page-faq-en').intro.find((b: any) => b._type === 'quoteBlock');
    expect(quote.testimonial._ref).toBe('testimonial-en-ann');
    expect(byId('post-en-hello').content.find((b: any) => b._type === 'faqBlock').faq._ref).toBe('faq-en-q1');
    expect(calls).toContain('src/assets/content/blog/hello/pic.jpg');
    expect(calls).toContain('src/assets/content/fr/blog/hello/pic.jpg');
  });

  it('names the document and the slug when a quote or FAQ is not in the content', async () => {
    const c = content();
    c.pages.fr.faq.intro = md('{% quote testimonial="nobody" /%}');
    await expect(build(c)).rejects.toThrow('page-faq-fr.intro: testimonial "nobody" is not in the fr content');
    const d = content();
    d.posts.en[0].entry.content = md('{% faq faq="nope" /%}');
    await expect(build(d)).rejects.toThrow('post-en-hello.content: FAQ "nope" is not in the en content');
    const e = content();
    e.pages.en.faq.questions = ['gone'];
    await expect(build(e)).rejects.toThrow('page-faq-en: FAQ "gone" is not in the en content');
  });

  it('is idempotent and uploads each distinct path once', async () => {
    const one = await build();
    const two = await build();
    expect(two.docs).toEqual(one.docs);
    expect(JSON.stringify(two.docs)).toBe(JSON.stringify(one.docs));
    expect(new Set(one.calls).size).toBe(one.calls.length);
    // top.jpg is used by a home photo and a story image, uploaded once
    expect(one.calls.filter((p) => p.endsWith('/top.jpg'))).toHaveLength(1);
    expect(one.docs.map((d) => d._id)).toEqual([...new Set(one.docs.map((d) => d._id))]);
  });
});
