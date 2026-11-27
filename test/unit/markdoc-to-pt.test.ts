import Markdoc from '@markdoc/markdoc';
import { createReader } from '@keystatic/core/reader';
import { describe, expect, it } from 'vitest';
import keystaticConfig from '../../keystatic.config';
import { toPortableText } from '../../scripts/sanity/markdoc-to-pt';
import { renderRichText } from '../../src/lib/rich-text';

const refs = {
  image: (p: string) => `image-${p}`,
  testimonial: (s: string) => `testimonial-${s}`,
  faq: (s: string) => `faq-${s}`,
};
const convert = (src: string) => toPortableText(Markdoc.parse(src), refs) as any[];

describe('toPortableText', () => {
  it('turns bold, italic and a link into spans, with the link in markDefs', () => {
    const [block] = convert('Hi **bold** and *it* and [link](/x).');
    expect(block._type).toBe('block');
    expect(block.style).toBe('normal');
    expect(block.markDefs).toHaveLength(1);
    expect(block.markDefs[0]).toMatchObject({ _type: 'link', href: '/x' });
    const bold = block.children.find((s: any) => s.text === 'bold');
    expect(bold.marks).toEqual(['strong']);
    expect(block.children.find((s: any) => s.text === 'it').marks).toEqual(['em']);
    expect(block.children.find((s: any) => s.text === 'link').marks).toEqual([block.markDefs[0]._key]);
    expect(block.children.map((s: any) => s.text).join('')).toBe('Hi bold and it and link.');
  });

  it('keeps a soft line break as the single space Markdoc rendered, and a hard break as a newline', () => {
    const [soft] = convert('roadmap.\nI am here');
    expect(soft.children.map((s: any) => s.text).join('')).toBe('roadmap. I am here');
    expect(renderRichText([soft])).toBe('<article><p>roadmap. I am here</p></article>');
    const [hard] = convert('roadmap.\\\nI am here');
    expect(hard.children.map((s: any) => s.text).join('')).toBe('roadmap.\nI am here');
  });

  it('turns ## and ### into h2 and h3', () => {
    const out = convert('## Big\n\n### Small');
    expect(out.map((b) => b.style)).toEqual(['h2', 'h3']);
  });

  it('turns bullet and numbered lists into listItem blocks with levels', () => {
    const out = convert('- a\n  - b\n- c\n\n1. x\n   1. y\n2. z');
    expect(out.map((b) => [b.listItem, b.level, b.children[0].text])).toEqual([
      ['bullet', 1, 'a'],
      ['bullet', 2, 'b'],
      ['bullet', 1, 'c'],
      ['number', 1, 'x'],
      ['number', 2, 'y'],
      ['number', 1, 'z'],
    ]);
  });

  it('turns a > quote into a blockquote block', () => {
    const [b] = convert('> wise words');
    expect(b.style).toBe('blockquote');
    expect(b.children[0].text).toBe('wise words');
  });

  it('turns --- into a divider', () => {
    const [b] = convert('---');
    expect(b).toMatchObject({ _type: 'divider' });
    expect(b._key).toBeTruthy();
  });

  it('turns an image into inlineImage with the asset ref and alt', () => {
    const [b] = convert('![A cat](/photos/cat.jpg "Sleepy")');
    expect(b).toMatchObject({
      _type: 'inlineImage',
      asset: { _type: 'reference', _ref: 'image-/photos/cat.jpg' },
      alt: 'A cat',
      title: 'Sleepy',
    });
  });

  it('turns quote, faq and bookCall tags into their blocks', () => {
    const out = convert(
      '{% quote testimonial="anne" /%}\n\n{% faq faq="cost" /%}\n\n{% bookCall text="Talk?" buttonLabel="Book" booking="coaching" /%}',
    );
    expect(out[0]).toMatchObject({ _type: 'quoteBlock', testimonial: { _type: 'reference', _ref: 'testimonial-anne' } });
    expect(out[1]).toMatchObject({ _type: 'faqBlock', faq: { _type: 'reference', _ref: 'faq-cost' } });
    expect(out[2]).toMatchObject({ _type: 'bookCallBlock', text: 'Talk?', buttonLabel: 'Book', booking: 'coaching' });
  });

  it('keeps both marks on a link inside bold', () => {
    const [b] = convert('**[both](/x)**');
    expect(b.children[0].marks).toEqual(['strong', b.markDefs[0]._key]);
  });

  it('keeps italic in a heading', () => {
    const [b] = convert('## Big *idea*');
    expect(b.style).toBe('h2');
    expect(b.children.find((s: any) => s.text === 'idea').marks).toEqual(['em']);
  });

  it('drops an empty paragraph', () => {
    const empty = Markdoc.parse('x');
    (empty.children[0].children[0].children[0].attributes as any).content = '  ';
    expect(toPortableText(empty, refs)).toEqual([]);
  });

  it('throws on an unknown tag, naming it', () => {
    expect(() => convert('{% mystery /%}')).toThrow('Unsupported Markdoc tag "mystery"');
  });

  it('throws on an unsupported node type, naming it', () => {
    expect(() => convert('```\ncode\n```')).toThrow('Unsupported Markdoc node "fence"');
    expect(() => convert('a ~~b~~')).toThrow('Unsupported Markdoc node "s"');
  });

  it('is deterministic and gives every block, span and markDef a unique _key', () => {
    const src = 'A [l](/x) **b**\n\n- i\n\n---';
    const a = convert(src);
    expect(convert(src)).toEqual(a);
    const keys: string[] = [];
    for (const b of a) {
      keys.push(b._key);
      for (const s of b.children ?? []) keys.push(s._key);
      for (const m of b.markDefs ?? []) keys.push(m._key);
    }
    expect(keys.every(Boolean)).toBe(true);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

/** Plain text of Markdoc: every inline container's text, in order. Block objects keep their text in attributes, so only text nodes count. */
function markdocText(node: any): string[] {
  const out: string[] = [];
  const inline = (n: any): string =>
    n.children
      .map((c: any) => (c.type === 'text' ? c.attributes.content : c.type === 'softbreak' || c.type === 'hardbreak' ? '\n' : inline(c)))
      .join('');
  const visit = (n: any) => {
    if (n.type === 'inline') out.push(inline(n));
    else n.children.forEach(visit);
  };
  visit(node);
  return out;
}
const ptText = (blocks: any[]) => blocks.filter((b) => b._type === 'block').map((b) => b.children.map((s: any) => s.text).join(''));
const collapse = (parts: string[]) => parts.join(' ').replace(/\s+/g, ' ').trim();

describe('round trip over src/content', () => {
  it('keeps the plain text of every rich-text field', async () => {
    const reader = createReader(process.cwd(), keystaticConfig);
    const nodes: [string, any][] = [];
    const take = async (label: string, entry: any) => {
      for (const [k, v] of Object.entries(entry ?? {})) {
        const val: any = typeof v === 'function' ? await (v as () => unknown)() : v;
        if (val && typeof val === 'object' && val.node?.type === 'document') nodes.push([`${label}.${k}`, val.node]);
      }
    };
    for (const [name, s] of Object.entries(reader.singletons)) await take(name, await (s as any).read());
    for (const [name, c] of Object.entries(reader.collections)) {
      for (const slug of await (c as any).list()) await take(`${name}/${slug}`, await (c as any).read(slug));
    }
    expect(nodes.length).toBeGreaterThan(5);
    for (const [label, node] of nodes) {
      const pt = toPortableText(node, refs);
      expect(collapse(ptText(pt as any[])), label).toBe(collapse(markdocText(node)));
    }
  });
});
