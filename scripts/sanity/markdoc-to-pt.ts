import type { PortableTextBlock } from '@portabletext/types';

/**
 * Markdoc (as the Keystatic reader returns it) to Portable Text, in exactly the
 * shape studio/schemas/fields.ts `richText` defines. Used by the one-off
 * migration. Nothing is dropped silently: a node or tag it cannot express throws.
 *
 * Keystatic bundles Markdoc 0.4, the site uses 0.5; their trees have the same
 * shape, so nodes are read structurally rather than by class.
 */

type MdNode = {
  type: string;
  tag?: string;
  attributes: Record<string, any>;
  children: MdNode[];
};

export interface PortableTextRefs {
  /** Asset _id for an image path as Keystatic saved it */
  image(path: string): string;
  testimonial(slug: string): string;
  faq(slug: string): string;
}

type Span = { _type: 'span'; _key: string; text: string; marks: string[] };
type MarkDef = { _type: 'link'; _key: string; href: string };

const unsupportedNode = (n: MdNode): never => {
  throw new Error(`Unsupported Markdoc node "${n.type}"`);
};
const ref = (id: string) => ({ _type: 'reference', _ref: id });

export function toPortableText(node: unknown, refs: PortableTextRefs): PortableTextBlock[] {
  let counter = 0;
  const key = () => `k${++counter}`;
  const out: any[] = [];

  /** Spans and link markDefs of one inline container. Images split it, so they come back as `parts`. */
  function inlineParts(container: MdNode): (({ spans: Span[]; markDefs: MarkDef[] }) | any)[] {
    const parts: any[] = [];
    let spans: Span[] = [];
    let markDefs: MarkDef[] = [];
    const flush = () => {
      if (spans.some((s) => s.text.trim())) parts.push({ spans, markDefs });
      spans = [];
      markDefs = [];
    };
    const add = (text: string, marks: string[]) => {
      const last = spans[spans.length - 1];
      if (last && last.marks.join() === marks.join()) last.text += text;
      else spans.push({ _type: 'span', _key: key(), text, marks: [...marks] });
    };
    const walk = (n: MdNode, marks: string[]) => {
      switch (n.type) {
        case 'text':
          return add(String(n.attributes.content), marks);
        case 'softbreak':
          // Markdoc's softbreak transform renders a single space, not a line break
          return add(' ', marks);
        case 'hardbreak':
          return add('\n', marks);
        case 'strong':
        case 'em':
          return n.children.forEach((c) => walk(c, [...marks, n.type]));
        case 'link': {
          const def: MarkDef = { _type: 'link', _key: key(), href: String(n.attributes.href) };
          markDefs.push(def);
          return n.children.forEach((c) => walk(c, [...marks, def._key]));
        }
        case 'image':
          flush();
          parts.push(image(n));
          return;
        default:
          return unsupportedNode(n);
      }
    };
    container.children.forEach((c) => walk(c, []));
    flush();
    return parts;
  }

  const image = (n: MdNode) => ({
    _type: 'inlineImage',
    _key: key(),
    asset: ref(refs.image(String(n.attributes.src))),
    alt: String(n.attributes.alt ?? ''),
    ...(n.attributes.title ? { title: String(n.attributes.title) } : {}),
  });

  /** Push the blocks for a paragraph or heading's inline content. */
  function pushInline(container: MdNode, extra: { style: string; listItem?: string; level?: number }) {
    const inline = container.children.find((c) => c.type === 'inline');
    for (const c of container.children) if (c.type !== 'inline') unsupportedNode(c);
    if (!inline) return;
    for (const part of inlineParts(inline)) {
      if (!part.spans) {
        out.push(part);
        continue;
      }
      out.push({ _type: 'block', _key: key(), ...extra, markDefs: part.markDefs, children: part.spans });
    }
  }

  function tag(n: MdNode) {
    const a = n.attributes;
    switch (n.tag) {
      case 'quote':
        return out.push({ _type: 'quoteBlock', _key: key(), testimonial: ref(refs.testimonial(String(a.testimonial))) });
      case 'faq':
        return out.push({ _type: 'faqBlock', _key: key(), faq: ref(refs.faq(String(a.faq))) });
      case 'bookCall':
        return out.push({
          _type: 'bookCallBlock',
          _key: key(),
          ...(a.text !== undefined ? { text: String(a.text) } : {}),
          ...(a.buttonLabel !== undefined ? { buttonLabel: String(a.buttonLabel) } : {}),
          ...(a.booking !== undefined ? { booking: String(a.booking) } : {}),
        });
      default:
        throw new Error(`Unsupported Markdoc tag "${n.tag}"`);
    }
  }

  function list(n: MdNode, level: number) {
    const listItem = n.attributes.ordered ? 'number' : 'bullet';
    for (const item of n.children) {
      if (item.type !== 'item') unsupportedNode(item);
      for (const c of item.children) {
        if (c.type === 'inline') pushInline({ ...item, children: [c] }, { style: 'normal', listItem, level });
        else if (c.type === 'paragraph') pushInline(c, { style: 'normal', listItem, level });
        else if (c.type === 'list') list(c, level + 1);
        else unsupportedNode(c);
      }
    }
  }

  function block(n: MdNode) {
    switch (n.type) {
      case 'paragraph':
        return pushInline(n, { style: 'normal' });
      case 'heading': {
        const level = n.attributes.level;
        if (level !== 2 && level !== 3) throw new Error(`Unsupported Markdoc node "heading" of level ${level}`);
        return pushInline(n, { style: `h${level}` });
      }
      case 'list':
        return list(n, 1);
      case 'blockquote':
        for (const c of n.children) {
          if (c.type !== 'paragraph') unsupportedNode(c);
          pushInline(c, { style: 'blockquote' });
        }
        return;
      case 'hr':
        return out.push({ _type: 'divider', _key: key() });
      case 'tag':
        return tag(n);
      default:
        return unsupportedNode(n);
    }
  }

  (node as MdNode).children.forEach(block);
  return out as PortableTextBlock[];
}
