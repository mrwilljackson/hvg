import { describe, expect, it } from 'vitest';
import snapshot from '../fixtures/content.json';
import { getFabric, getFaqs, getPage, getSettings, getTestimonials } from '../../src/lib/content';
import { getPosts } from '../../src/lib/posts';
import { makeStore, type Doc } from '../../src/lib/sanity';

const docs = snapshot as unknown as Doc[];
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const find = (id: string) => docs.find((d) => d._id === id)!;

describe('content helpers', () => {
  it("reads the home page in French from the snapshot", async () => {
    const home = await getPage('home', 'fr');
    expect(home.heroLine1).toBe(find('page-home-fr').heroLine1);
    expect((await getPage('home')).heroLine1).toBe('Your work matters…');
  });

  it("falls back to the default fabric's slug", async () => {
    const settings = await getSettings();
    expect(settings.defaultFabric).toBe('fabric-01');
    const fabric = await getFabric();
    expect(fabric.slug).toBe('fabric-01');
    expect(fabric.tile.asset._ref).toBe((await getFabric('fabric-01')).tile.asset._ref);
  });

  it('gives a page its fabric as a slug', async () => {
    expect((await getPage('coaching')).fabric).toBe('fabric-04');
  });

  it("lists a FAQ page's questions as slugs, in order", async () => {
    const { questions } = await getPage('faq');
    expect(questions).toEqual([
      'what-are-the-benefits-of-leadership-coaching-for-ngo-managers',
      'how-much-does-executive-coaching-cost-and-is-it-worth-the-investment',
      'how-do-i-choose-the-right-coach-for-humanitarian-work',
      'how-do-i-book-a-leadership-discovery-call',
    ]);
    const faqs = await getFaqs();
    for (const slug of questions) expect(faqs.some((f) => f.slug === slug), slug).toBe(true);
  });

  it('returns testimonials with their slugs', async () => {
    const all = await getTestimonials();
    expect(all).toHaveLength(docs.filter((d) => d._type === 'testimonial' && d.language === 'en').length);
    expect(all.length).toBeGreaterThan(0);
    expect(all[0]).toHaveProperty('slug');
    expect(all[0]).toHaveProperty('quote');
  });

  it('has the four coaching packages with the right booking options', async () => {
    const { packages } = await getPage('coaching');
    expect(packages.map((p) => p.button.booking)).toEqual(['coaching', 'coaching', 'coaching', 'discovery']);
  });

  it('has no fixed button on consulting and facilitation', async () => {
    expect('button' in (await getPage('consulting'))).toBe(false);
    expect('button' in (await getPage('facilitation'))).toBe(false);
  });
});

describe('unset fields read as the Keystatic reader gave them', () => {
  it('gives a button with no link href: null, and keeps its text fields as strings', async () => {
    const edited = clone(docs);
    const home = edited.find((d) => d._id === 'page-home-en')!;
    delete home.cards[0].button.href;
    delete home.cards[0].body;
    delete home.heroLine2;
    const page = await getPage('home', 'en', makeStore(edited));
    expect(page.cards[0].button.href).toBeNull();
    expect(page.cards[0].body).toBe('');
    expect(page.heroLine2).toBe('');
    expect(page.cards[0].button.booking).toBe('none');
  });

  it('gives an empty link href: null too', async () => {
    const page = await getPage('home', 'fr');
    expect(page.intro.button.href).toBeNull();
  });

  it('gives a testimonial with no role role: null', async () => {
    const edited = clone(docs);
    delete edited.find((d) => d._id === 'testimonial-en-anne-framework')!.role;
    const all = await getTestimonials('en', makeStore(edited));
    expect(all.find((t) => t.slug === 'anne-framework')!.role).toBeNull();
  });

  it('gives no fabric as null, and no tickboxes as false', async () => {
    const edited = clone(docs);
    const faq = edited.find((d) => d._id === 'page-faq-en')!;
    delete faq.fabric;
    delete faq.showTestimonial;
    const page = await getPage('faq', 'en', makeStore(edited));
    expect(page.fabric).toBeNull();
    expect(page.showTestimonial).toBe(false);
  });
});

describe('photos', () => {
  it('keep their crop and hotspot, so the image URL and focus follow the crop', async () => {
    const edited = clone(docs);
    const home = edited.find((d) => d._id === 'page-home-en')!;
    home.intro.photo.crop = { _type: 'sanity.imageCrop', left: 0.25, right: 0, top: 0, bottom: 0 };
    const page = await getPage('home', 'en', makeStore(edited));
    expect(page.intro.photo?.crop).toEqual(home.intro.photo.crop);
    expect(page.intro.photo?.hotspot).toEqual(home.intro.photo.hotspot);
  });

  it('read the photo credit, trimmed, and an empty one when there is none', async () => {
    const edited = clone(docs);
    const home = edited.find((d) => d._id === 'page-home-en')!;
    home.intro.photo.credit = '  © Jane Doe ';
    delete home.experience.photo.credit;
    const page = await getPage('home', 'en', makeStore(edited));
    expect(page.intro.photo?.credit).toBe('© Jane Doe');
    expect(page.experience.photo?.credit).toBe('');
  });
});

describe('a missing document', () => {
  it('names the document when a French page is missing', async () => {
    const store = makeStore(docs.filter((d) => d._id !== 'page-faq-fr'));
    await expect(getPage('faq', 'fr', store)).rejects.toThrow('Missing content: page-faq-fr');
  });
});

describe('a reference to a document that is not published', () => {
  const withRef = (id: string, edit: (d: Doc) => void) => {
    const edited = clone(docs);
    edit(edited.find((d) => d._id === id)!);
    return makeStore(edited);
  };

  it("names the page, its fabric field and the missing fabric", async () => {
    const store = withRef('page-coaching-en', (d) => (d.fabric = { _type: 'reference', _ref: 'draft-fabric-id', _weak: true }));
    await expect(getPage('coaching', 'en', store)).rejects.toThrow(
      '"page-coaching-en" (fabric) refers to "draft-fabric-id", which is not published. Publish it, or remove it from the page.',
    );
  });

  it("names the FAQ page, its questions field and the missing FAQ", async () => {
    const store = withRef('page-faq-en', (d) => d.questions.push({ _type: 'reference', _key: 'k', _ref: 'draft-faq-id', _weak: true }));
    await expect(getPage('faq', 'en', store)).rejects.toThrow(
      '"page-faq-en" (questions) refers to "draft-faq-id", which is not published. Publish it, or remove it from the page.',
    );
  });

  it("names Site settings, its defaultFabric field and the missing fabric", async () => {
    const store = withRef('settings', (d) => (d.defaultFabric = { _type: 'reference', _ref: 'draft-fabric-id', _weak: true }));
    await expect(getSettings(store)).rejects.toThrow(
      '"settings" (defaultFabric) refers to "draft-fabric-id", which is not published. Publish it, or remove it from Site settings.',
    );
  });
});

describe('getPosts', () => {
  it('lists published posts newest first, leaving out future-dated ones', async () => {
    // A date well past any post, so the check does not depend on when Hannah last published
    const posts = await getPosts('en', new Date('2030-01-01'));
    expect(posts.length).toBeGreaterThan(0);
    const times = posts.map((p) => p.data.date.getTime());
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(await getPosts('en', new Date('2000-01-01'))).toEqual([]);
  });

  it('reads a French post with its English twin as a slug', async () => {
    const [fr] = await getPosts('fr', new Date('2030-01-01'));
    const en = await getPosts('en', new Date('2030-01-01'));
    expect(fr.data.translationOf).toBeTruthy();
    expect(en.map((p) => p.slug)).toContain(fr.data.translationOf);
    expect(Array.isArray(fr.body)).toBe(true);
  });

  it("carries each post's document id, for error messages that name it", async () => {
    for (const lang of ['en', 'fr'] as const) {
      for (const p of await getPosts(lang, new Date('2030-01-01'))) {
        expect(find(p.id)?._type).toBe('post');
        expect(find(p.id).slug.current).toBe(p.slug);
      }
    }
  });
});

describe('testimonial order', () => {
  // The order Hannah drags testimonials into in the Studio (orderRank), with
  // any not yet ranked after them, by file name
  it('follows orderRank, then puts unranked ones last by file name', async () => {
    const edited = clone(docs).filter((d) => !(d._type === 'testimonial' && d.language === 'en'));
    const t = (slug: string, orderRank?: string) => ({ _id: slug, _type: 'testimonial', language: 'en', slug: { current: slug }, name: slug, quote: 'q', ...(orderRank ? { orderRank } : {}) });
    edited.push(t('a-last', '0|i0000g:'), t('b-first', '0|i00007:'), t('d-unranked'), t('c-unranked'));
    const read = await getTestimonials('en', makeStore(edited as Doc[]));
    expect(read.map((x) => x.slug)).toEqual(['b-first', 'a-last', 'c-unranked', 'd-unranked']);
  });
});
