import Markdoc, { type Config, type Node } from '@markdoc/markdoc';

/** An optimised version of an inline image, keyed by the path Keystatic saved. */
export interface RichTextImage {
  src: string;
  srcset?: string;
  width: number;
  height: number;
}

type AnyNode = { type: string };

/** Paths of every image in the text, in order (duplicates removed). */
export function imageSources(node: AnyNode): string[] {
  const found = new Set<string>();
  for (const child of (node as unknown as Node).walk()) {
    if (child.type === 'image' && typeof child.attributes.src === 'string') found.add(child.attributes.src);
  }
  return [...found];
}

/**
 * Render rich text saved by Keystatic's formatting toolbar to HTML (text is escaped).
 * Inline images are swapped for their optimised versions in `images`; an image
 * without one is an error, so a raw /src/assets path never reaches the page.
 *
 * Keystatic bundles Markdoc 0.4, the site uses 0.5; their syntax trees have the
 * same shape, so the node is accepted structurally rather than by class.
 */
export function renderRichText(node: AnyNode, images: Record<string, RichTextImage> = {}): string {
  const config: Config = {
    nodes: {
      image: {
        attributes: { src: { type: String }, alt: { type: String }, title: { type: String } },
        transform(n) {
          const path = String(n.attributes.src);
          const img = images[path];
          if (!img) throw new Error(`Inline image "${path}" has no optimised version. Re-upload it in Keystatic or fix the path.`);
          return new Markdoc.Tag('img', {
            src: img.src,
            ...(img.srcset ? { srcset: img.srcset, sizes: '(min-width: 1000px) 632px, 100vw' } : {}),
            width: img.width,
            height: img.height,
            alt: n.attributes.alt ?? '',
            ...(n.attributes.title ? { title: n.attributes.title } : {}),
            loading: 'lazy',
            decoding: 'async',
          });
        },
      },
    },
  };
  return Markdoc.renderers.html(Markdoc.transform(node as unknown as Node, config));
}
