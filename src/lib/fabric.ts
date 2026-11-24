import { getImage } from 'astro:assets';
import type { Fabric } from './content';
import { resolveImage } from './images';

/** CSS custom properties that set a page's fabric (used by bands, strips and hero wash). */
export async function fabricStyle(fabric: Fabric): Promise<string> {
  const tile = resolveImage(fabric.tile, `fabrics/${fabric.slug}.yaml`);
  const img = await getImage({ src: tile, format: 'webp', width: 1200, quality: 75 });
  return `--fabric: url(${img.src})`;
}
