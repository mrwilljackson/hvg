import type { ImageMetadata } from 'astro';

const images = import.meta.glob<ImageMetadata>('/src/assets/**/*.{jpg,jpeg,png,webp,avif,svg}', {
  eager: true,
  import: 'default',
});

/**
 * Turn a path stored by Keystatic (e.g. "/src/assets/content/pages/x.jpg")
 * into Astro image metadata. `source` names the content file the path came
 * from, so a missing photo produces a helpful build error.
 */
export function resolveImage(path: string, source: string): ImageMetadata {
  const key = path.startsWith('/') ? path : `/${path}`;
  const img = images[key];
  if (!img) {
    throw new Error(`Missing image "${path}" referenced in src/content/${source}. Re-upload it in Keystatic or fix the path.`);
  }
  return img;
}
