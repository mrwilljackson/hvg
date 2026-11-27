import { describe, expect, it } from 'vitest';
import { focusPosition, imageSet, imageUrl } from '../../src/lib/images';
import { fabricStyle } from '../../src/lib/fabric';

const jpg = (extra = {}) => ({ _type: 'image', asset: { _ref: 'image-abc-1600x1200-jpg' }, ...extra }) as any;

describe('imageSet', () => {
  it('gives a srcset entry per width, src at the largest, and the size at that width', () => {
    const set = imageSet(jpg(), [400, 760, 1140]);
    const entries = set.srcset!.split(', ');
    expect(entries).toHaveLength(3);
    expect(entries[0]).toContain('w=400');
    expect(entries[1]).toContain('w=760');
    expect(entries[2]).toContain('w=1140');
    expect(entries[2]).toMatch(/ 1140w$/);
    expect(set.src).toContain('w=1140');
    expect(set.src).toContain('auto=format');
    expect(set.width).toBe(1140);
    expect(set.height).toBe(855);
  });

  it('passes quality through', () => {
    expect(imageSet(jpg(), [1200], { quality: 75 }).src).toContain('q=75');
  });

  it('serves an SVG as uploaded, with no srcset', () => {
    const set = imageSet({ asset: { _ref: 'image-def-800x400-svg' } } as any, [400, 800]);
    expect(set.srcset).toBeUndefined();
    expect(set.src).toMatch(/\/def-800x400\.svg$/);
    expect(set.src).not.toContain('w=');
    expect(set.width).toBe(800);
    expect(set.height).toBe(400);
  });

  it('builds a Sanity CDN url', () => {
    expect(imageUrl(jpg()).width(100).url()).toContain('cdn.sanity.io/images/');
  });
});

describe('focusPosition', () => {
  it('maps the hotspot to percentages', () => {
    expect(focusPosition(jpg({ hotspot: { x: 0.5, y: 0, width: 1, height: 1 } }))).toBe('50% 0%');
  });
  it('is the centre with no hotspot', () => {
    expect(focusPosition(jpg())).toBe('50% 50%');
  });
});

describe('fabricStyle', () => {
  it('asks for a 1200 px tile at quality 75', async () => {
    const style = await fabricStyle({ slug: 'f', tile: jpg() } as any);
    expect(style).toMatch(/^--fabric: url\(/);
    expect(style).toContain('w=1200');
    expect(style).toContain('q=75');
  });
});
