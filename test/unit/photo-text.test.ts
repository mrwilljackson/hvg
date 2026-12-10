import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import PhotoText from '../../src/components/PhotoText.astro';

const props = {
  photo: { asset: { _ref: 'image-4c06c230e4d03eb0d339bcd7242007a2cd8013e7-1200x1500-jpg', _type: 'reference' }, alt: 'Hannah', credit: '' } as never,
  side: 'right' as const,
  heading: 'Bringing field experience',
  lead: 'Today, I combine',
  body: 'As an EMCC coach',
};
const render = async (extra: Record<string, unknown> = {}) => (await AstroContainer.create()).renderToString(PhotoText, { props: { ...props, ...extra } });
const textColumn = (html: string) => html.match(/<div class="photo-text__text[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/)?.[0] ?? '';

describe('PhotoText', () => {
  it('keeps the heading in the text column by default', async () => {
    const html = await render();
    expect(textColumn(html)).toContain('<h2');
  });

  it('with headingAcross, puts the heading above both photo and text, first in the grid', async () => {
    const html = await render({ headingAcross: true });
    expect(html).toContain('photo-text--heading-across');
    expect(html).toMatch(/<div class="grid[^"]*"[^>]*>\s*<h2 class="photo-text__heading[^"]*"[^>]*>Bringing field experience<\/h2>\s*<div class="photo-text__photo/);
    expect(textColumn(html)).not.toContain('<h2');
    expect(html.match(/<h2/g)).toHaveLength(1);
  });

  it('with headingAcross but no heading, draws no empty heading', async () => {
    const html = await render({ headingAcross: true, heading: '' });
    expect(html).not.toContain('<h2');
  });
});
