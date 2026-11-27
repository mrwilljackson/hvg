import imageUrlBuilder from '@sanity/image-url';
import { sanityConfig } from './sanity';
import type { SanityImage } from './content-types';

const builder = imageUrlBuilder(sanityConfig);

/** A configured `@sanity/image-url` builder for a Sanity image field. */
export function imageUrl(img: SanityImage) {
  return builder.image(img);
}

/** Asset ids read `image-<hash>-<W>x<H>-<ext>`. */
function assetInfo(img: SanityImage): { width: number; height: number; ext: string } {
  const m = /^image-[^-]+-(\d+)x(\d+)-([a-z0-9]+)$/i.exec(img.asset._ref);
  if (!m) throw new Error(`Unreadable Sanity image id "${img.asset._ref}"`);
  return { width: Number(m[1]), height: Number(m[2]), ext: m[3].toLowerCase() };
}

export type ImageSet = { src: string; srcset?: string; width: number; height: number };

/**
 * URLs for one image at several widths, served by Sanity's image hosting.
 * `src` is the largest width; width and height describe it. An SVG is served
 * as uploaded, with no srcset.
 */
export function imageSet(img: SanityImage, widths: number[], opts: { quality?: number } = {}): ImageSet {
  const { width: natural, height: naturalHeight, ext } = assetInfo(img);
  if (ext === 'svg') {
    return { src: imageUrl(img).url(), width: natural, height: naturalHeight };
  }
  const at = (w: number) => {
    let b = imageUrl(img).width(w).auto('format');
    if (opts.quality) b = b.quality(opts.quality);
    return b.url();
  };
  const largest = Math.max(...widths);
  return {
    src: at(largest),
    srcset: widths.map((w) => `${at(w)} ${w}w`).join(', '),
    width: largest,
    height: Math.round((largest * naturalHeight) / natural),
  };
}

/** The old focus keywords, by the hotspot the migration set for each. */
const KEYWORDS: Record<string, string> = { '50% 50%': 'center', '50% 0%': 'top', '50% 100%': 'bottom', '0% 50%': 'left', '100% 50%': 'right' };

/**
 * CSS object-position from the image's hotspot; the centre when it has none.
 * A hotspot at one of the old focus positions is written as its keyword, so the
 * markup stays what it was before the move to Sanity.
 */
export function focusPosition(img: SanityImage): string {
  const h = img.hotspot;
  const position = h ? `${h.x * 100}% ${h.y * 100}%` : '50% 50%';
  return KEYWORDS[position] ?? position;
}
