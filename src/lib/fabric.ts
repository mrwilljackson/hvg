import type { Fabric } from './content';
import { imageSet } from './images';

/** CSS custom properties that set a page's fabric (used by bands, strips and hero wash). */
export async function fabricStyle(fabric: Fabric): Promise<string> {
  return `--fabric: url(${imageSet(fabric.tile, [1200], { quality: 75 }).src})`;
}
