import { describe, expect, it } from 'vitest';
import { photo } from '../schemas/fields';
import { PAGE_TYPES } from '../schemas/pages';
import { schemaTypes } from '../schemas';

const PAGE_KEYS = ['home', 'coaching', 'bookACall', 'story', 'faq', 'reviews', 'consulting', 'facilitation', 'privacy', 'terms', 'legal'];

const type = (name: string): any => {
  const found = (schemaTypes as any[]).find((t) => t.name === name);
  if (!found) throw new Error(`no schema type ${name}`);
  return found;
};
const field = (t: any, name: string): any => {
  const found = t.fields.find((f: any) => f.name === name);
  if (!found) throw new Error(`no field ${name} on ${t.name}`);
  return found;
};

describe('schemas', () => {
  it('has a document type for every page key', () => {
    expect(Object.keys(PAGE_TYPES).sort()).toEqual([...PAGE_KEYS].sort());
    for (const key of PAGE_KEYS) expect(type(PAGE_TYPES[key as keyof typeof PAGE_TYPES]).type).toBe('document');
  });

  it('keeps FAQ blocks out of FAQ answers, and in post bodies', () => {
    const members = (f: any) => f.of.map((m: any) => m.name ?? m.type);
    expect(members(field(type('faq'), 'answer'))).not.toContain('faqBlock');
    expect(members(field(type('post'), 'content'))).toContain('faqBlock');
  });

  it('limits translationOf to English posts, by the edited document language', () => {
    const f = field(type('post'), 'translationOf');
    expect(f.type).toBe('reference');
    expect(f.to).toEqual([{ type: 'post' }]);
    expect(f.options.filter({ document: { language: 'en' } })).toEqual({ filter: 'language == $lang', params: { lang: 'en' } });
    // A French post still offers English posts only.
    expect(f.options.filter({ document: { language: 'fr' } }).params).toEqual({ lang: 'en' });
  });

  it('keeps only the heading of the home benefits section, as the latest posts replace its lines', () => {
    const benefits = field(type('pageHome'), 'benefits') as { fields: { name: string }[] };
    expect(benefits.fields.map((f) => f.name)).toEqual(['heading']);
  });

  it('links a French post to its English version weakly, so either can be unpublished on its own', () => {
    expect(field(type('post'), 'translationOf').weak).toBe(true);
  });

  it('shows the testimonial translated tick only in French', () => {
    const f = field(type('testimonial'), 'translated');
    expect(f.type).toBe('boolean');
    expect(f.hidden({ document: { language: 'en' } })).toBe(true);
    expect(f.hidden({ document: { language: 'fr' } })).toBe(false);
  });

  it('gives every photo a hotspot', () => {
    expect(photo('photo', 'Photo').options.hotspot).toBe(true);
    const seen: any[] = [];
    const walk = (f: any) => {
      if (f.type === 'image' && f.fields?.some((x: any) => x.name === 'alt') && f.name !== 'inlineImage') seen.push(f);
      for (const child of [...(f.fields ?? []), ...(f.of ?? [])]) walk(child);
    };
    for (const t of schemaTypes as any[]) for (const f of t.fields ?? []) walk(f);
    expect(seen.length).toBeGreaterThanOrEqual(4);
    for (const f of seen) expect(f.options?.hotspot, f.name).toBe(true);
  });
});

const isRequired = (f: any): boolean => {
  if (typeof f.validation !== 'function') return false;
  let required = false;
  const rule: any = { required: () => ((required = true), rule) };
  f.validation(rule);
  return required;
};

describe('buttons', () => {
  // Sanity skips the label's required check while the button object is unset, so the button itself is required.
  const buttonOf = (fields: any[]) => fields.find((f: any) => f.name === 'button');
  const page = (name: string) => type(name);

  it('are required on home cards and services', () => {
    for (const list of ['cards', 'services']) {
      const member = field(page('pageHome'), list).of[0];
      expect(isRequired(buttonOf(member.fields)), list).toBe(true);
    }
  });

  it('are required on coaching packages', () => {
    const member = field(page('pageCoaching'), 'packages').of[0];
    expect(isRequired(buttonOf(member.fields))).toBe(true);
  });

  it('are required on the home intro and experience sections, as in Keystatic', () => {
    for (const section of ['intro', 'experience']) {
      expect(isRequired(buttonOf(field(page('pageHome'), section).fields)), section).toBe(true);
    }
  });

  it('still require their text', () => {
    const member = field(page('pageCoaching'), 'packages').of[0];
    expect(isRequired(buttonOf(member.fields).fields.find((f: any) => f.name === 'label'))).toBe(true);
  });
});

describe('book a call block', () => {
  const block = () => field(type('post'), 'content').of.find((m: any) => m.name === 'bookCallBlock');

  it("starts with Keystatic's English text and button text", () => {
    expect(block().initialValue).toEqual({
      text: 'Interested to journey together? Let’s have a conversation.',
      buttonLabel: 'book a call here',
      booking: 'none',
    });
  });

  it('leaves the button text optional: an empty one shows the language default', () => {
    expect(isRequired(block().fields.find((f: any) => f.name === 'buttonLabel'))).toBe(false);
  });
});

describe('references to documents in a language', () => {
  // "Create new" would offer both languages' templates, so documents are only picked, never made here.
  const member = (t: string, f: string, name: string) => field(type(t), f).of.find((m: any) => m.name === name);

  it('offer no "Create new" in quote and FAQ blocks', () => {
    for (const t of ['post', 'pageStory']) {
      const body = t === 'post' ? 'content' : 'body';
      expect(member(t, body, 'quoteBlock').fields[0].options.disableNew, `${t} quote`).toBe(true);
      expect(member(t, body, 'faqBlock').fields[0].options.disableNew, `${t} faq`).toBe(true);
    }
  });

  it("offer no \"Create new\" in the FAQ page's questions", () => {
    expect(field(type('pageFaq'), 'questions').of[0].options.disableNew).toBe(true);
  });

  it('offer no "Create new" on a French post\'s English version', () => {
    expect(field(type('post'), 'translationOf').options.disableNew).toBe(true);
  });
});

describe('inline photos', () => {
  it('have no crop or hotspot (Keystatic had neither for photos in text)', () => {
    const inline = field(type('post'), 'content').of.find((m: any) => m.name === 'inlineImage');
    expect(inline.options?.hotspot).toBe(false);
  });

  it('call the title a tooltip, which is what it is on pages', () => {
    const inline = field(type('post'), 'content').of.find((m: any) => m.name === 'inlineImage');
    const title = inline.fields.find((f: any) => f.name === 'title');
    expect(title.title).toBe('Tooltip (optional)');
    expect(title.description).toMatch(/hover/i);
  });
});

describe('slug notes', () => {
  const note = (t: string) => field(type(t), 'slug').description as string;

  it('tells a post its French version has its own French slug', () => {
    expect(note('post')).toBe("The post's address. Changing it breaks existing links. A French post has its own French slug.");
  });

  it('tells FAQs the slug is the anchor on the FAQ page, and pairs the French twin', () => {
    expect(note('faq')).toContain('changing it breaks existing links');
    expect(note('faq')).toContain('exactly the English version');
    expect(note('faq')).not.toContain('blocks find it');
  });

  it('tells testimonials the French slug pairs the twins, without the out-of-date block reason', () => {
    expect(note('testimonial')).toContain('exactly the English version');
    expect(note('testimonial')).not.toContain('blocks find it');
  });
});

import { calComLink } from '../schemas/settings';

describe('booking links', () => {
  it('are on Site settings and French settings, one per booking option', () => {
    for (const t of ['settings', 'settingsFr']) {
      expect(field(type(t), 'booking').fields.map((f: any) => f.name)).toEqual(['coaching', 'discovery', 'facilitation', 'consulting']);
    }
  });
  it('accept an empty field or a Cal.com link', () => {
    expect(calComLink(undefined)).toBe(true);
    expect(calComLink('https://cal.com/hannah/discovery')).toBe(true);
    expect(calComLink('https://app.cal.com/hannah/discovery')).toBe(true);
  });
  it('explain what to paste when the link is not a Cal.com one', () => {
    expect(calComLink('https://calendly.com/hannah/discovery')).toMatch(/cal\.com\//);
    expect(calComLink('https://cal.com/')).toMatch(/cal\.com\//);
  });
});
