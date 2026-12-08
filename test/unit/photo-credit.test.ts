import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import PhotoCredit from '../../src/components/PhotoCredit.astro';
import Photo from '../../src/components/Photo.astro';

const photo = (credit?: string) => ({
  asset: { _ref: 'image-4c06c230e4d03eb0d339bcd7242007a2cd8013e7-1200x1500-jpg', _type: 'reference' },
  alt: 'Hannah in Dakar',
  ...(credit !== undefined ? { credit } : {}),
});

describe('PhotoCredit', () => {
  it('draws the credit as a figure caption', async () => {
    const c = await AstroContainer.create();
    const html = await c.renderToString(PhotoCredit, { props: { credit: '© Jane & Co' } });
    expect(html).toMatch(/<figcaption class="photo-credit"[^>]*>© Jane &amp; Co<\/figcaption>/);
  });

  it('draws nothing for an empty or blank credit', async () => {
    const c = await AstroContainer.create();
    expect((await c.renderToString(PhotoCredit, { props: { credit: '' } })).trim()).toBe('');
    expect((await c.renderToString(PhotoCredit, { props: { credit: '  ' } })).trim()).toBe('');
    expect((await c.renderToString(PhotoCredit, { props: {} })).trim()).toBe('');
  });
});

describe('Photo', () => {
  it('puts the credit inside the photo frame, after the image', async () => {
    const c = await AstroContainer.create();
    const html = await c.renderToString(Photo, { props: { photo: photo('Photo: Jane Doe') } });
    expect(html).toMatch(/<figure class="photo"[^>]*>\s*<img[^>]*>\s*<figcaption class="photo-credit"[^>]*>Photo: Jane Doe<\/figcaption>\s*<\/figure>/);
  });

  it('has no caption when the photo has no credit', async () => {
    const c = await AstroContainer.create();
    expect(await c.renderToString(Photo, { props: { photo: photo() } })).not.toContain('figcaption');
  });
});
