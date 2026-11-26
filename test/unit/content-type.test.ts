import { describe, expect, it } from 'vitest';
import { contentTypeFor } from '../../scripts/sanity/content-type';

describe('contentTypeFor', () => {
  it('maps image extensions, whatever the case', () => {
    expect(contentTypeFor('a/b/work-map.svg')).toBe('image/svg+xml');
    expect(contentTypeFor('x.JPG')).toBe('image/jpeg');
    expect(contentTypeFor('x.jpeg')).toBe('image/jpeg');
    expect(contentTypeFor('x.png')).toBe('image/png');
    expect(contentTypeFor('x.webp')).toBe('image/webp');
    expect(contentTypeFor('x.gif')).toBe('image/gif');
  });
  it('throws on an extension it does not know', () => {
    expect(() => contentTypeFor('x.bmp')).toThrow('x.bmp');
  });
});
