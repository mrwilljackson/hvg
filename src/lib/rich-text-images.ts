import type { PortableTextBlock } from '@portabletext/types';
import { imageSet } from './images';
import { imageSources, type RichTextImage } from './rich-text';

/**
 * Optimised versions of every inline image in a rich-text field, keyed by
 * Sanity asset id, for renderRichText. A drawing (SVG) gets no srcset.
 */
export function richTextImages(blocks: PortableTextBlock[]): Record<string, RichTextImage> {
  return Object.fromEntries(imageSources(blocks).map((id) => [id, imageSet({ asset: { _ref: id } }, [640, 960, 1280])]));
}
