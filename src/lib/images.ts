import { createImageUrlBuilder } from '@sanity/image-url';
import { sanityConfig } from './sanity';
import type { SanityImage } from './content-types';

const builder = createImageUrlBuilder(sanityConfig);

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

/**
 * The size of the part of the image that is shown: the whole asset, or the
 * crop Hannah set in the Studio, rounded as the URL builder rounds its `rect=`.
 */
function shownSize(img: SanityImage, width: number, height: number): { width: number; height: number } {
  const c = img.crop;
  if (!c) return { width, height };
  const left = Math.round(c.left * width);
  const top = Math.round(c.top * height);
  return { width: Math.round(width - c.right * width - left), height: Math.round(height - c.bottom * height - top) };
}

export type ImageSet = { src: string; srcset?: string; width: number; height: number };

/**
 * URLs for one image at several widths, served by Sanity's image hosting.
 * `src` is the largest width; width and height describe it. An SVG is served
 * as uploaded, with no srcset.
 */
export function imageSet(img: SanityImage, widths: number[], opts: { quality?: number } = {}): ImageSet {
  const asset = assetInfo(img);
  if (asset.ext === 'svg') {
    return { src: imageUrl(img).url(), width: asset.width, height: asset.height };
  }
  // With a crop, the builder serves only the cropped area (`rect=`), so the size is the crop's.
  const { width: natural, height: naturalHeight } = shownSize(img, asset.width, asset.height);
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

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** A fraction as a percentage, to at most two decimals (no float noise such as 28.999999999999996%). */
const percent = (v: number) => `${Math.round(v * 10000) / 100}%`;

/**
 * CSS object-position from the image's hotspot; the centre when it has none.
 * The hotspot is stored relative to the whole asset, but a cropped image shows
 * only the crop, so it is moved into the crop's own space (and held inside it).
 * A position at one of the old focus keywords is written as the keyword, so the
 * markup stays what it was before the move to Sanity.
 */
export function focusPosition(img: SanityImage): string {
  const h = img.hotspot;
  if (!h) return KEYWORDS['50% 50%'];
  const c = img.crop ?? { left: 0, right: 0, top: 0, bottom: 0 };
  const shownW = 1 - c.left - c.right;
  const shownH = 1 - c.top - c.bottom;
  const x = shownW > 0 ? clamp01((h.x - c.left) / shownW) : 0.5;
  const y = shownH > 0 ? clamp01((h.y - c.top) / shownH) : 0.5;
  const position = `${percent(x)} ${percent(y)}`;
  return KEYWORDS[position] ?? position;
}
