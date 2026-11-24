import { describe, expect, it } from 'vitest';
import { resolveImage } from '../../src/lib/images';

describe('resolveImage', () => {
  it('returns image metadata for a stored photo path', () => {
    const img = resolveImage('/src/assets/fabrics/fabric-02-temp.jpeg', 'pages/home.yaml');
    expect(typeof img.width).toBe('number');
    expect(img.width).toBeGreaterThan(0);
  });

  it('names the missing file and the content file it came from', () => {
    expect(() => resolveImage('/src/assets/content/pages/missing.jpg', 'pages/home.yaml')).toThrow(
      /missing\.jpg[\s\S]*pages\/home\.yaml|pages\/home\.yaml[\s\S]*missing\.jpg/,
    );
  });
});
