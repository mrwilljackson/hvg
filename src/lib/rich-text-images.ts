import { getImage } from 'astro:assets';
import { resolveImage } from './images';
import { imageSources, type RichTextImage } from './rich-text';

/**
 * Optimised versions of every inline image in a rich-text field, for
 * renderRichText. `source` names the content file, for error messages.
 */
export async function richTextImages(node: { type: string }, source: string): Promise<Record<string, RichTextImage>> {
  const entries = await Promise.all(
    imageSources(node).map(async (path) => {
      const meta = resolveImage(path, source);
      // A drawing (SVG) stays as it is: sharp at every size, with nothing to optimise
      if (meta.format === 'svg') return [path, { src: meta.src, width: meta.width, height: meta.height }] as const;
      const img = await getImage({ src: meta, widths: [640, 960, 1280], format: 'webp' });
      const width = Number(img.attributes.width ?? meta.width);
      const height = Number(img.attributes.height ?? meta.height);
      return [path, { src: img.src, srcset: img.srcSet.attribute, width, height }] as const;
    }),
  );
  return Object.fromEntries(entries);
}
