import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Img from '../../src/components/Img.astro';

// Astro's <Image> wrote its attributes in a fixed order, with the caller's scope
// attribute as ="true" among them and class last. Img keeps that markup.
describe('Img', () => {
  it('writes attributes in the order astro:assets Image did', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Img, {
      props: {
        class: 'post__cover',
        src: '/a.jpg',
        srcset: '/a.jpg 640w',
        width: 640,
        height: 480,
        alt: 'A',
        sizes: '100vw',
        style: 'object-position: top',
        loading: 'eager',
        fetchpriority: 'high',
        'data-astro-cid-abc': true,
      },
    });
    expect(html.trim()).toBe(
      '<img src="/a.jpg" srcset="/a.jpg 640w" alt="A" sizes="100vw" style="object-position: top" loading="eager" fetchpriority="high" data-astro-cid-abc="true" decoding="async" width="640" height="480" class="post__cover">',
    );
  });

  it('leaves out attributes that are not given', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Img, {
      props: { src: '/a.svg', width: 10, height: 20, alt: 'Map', loading: 'lazy', fetchpriority: undefined },
    });
    expect(html.trim()).toBe('<img src="/a.svg" alt="Map" loading="lazy" decoding="async" width="10" height="20">');
  });
});
