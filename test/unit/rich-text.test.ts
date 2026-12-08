import { describe, expect, it } from 'vitest';
import { imageSources, renderRichText } from '../../src/lib/rich-text';
import { getPage } from '../../src/lib/content';
import { block, divider, heading, inlineImage, span } from './pt';

describe('renderRichText', () => {
  it('turns headings, bold, lists and links into HTML', () => {
    const html = renderRichText([
      heading(2, 'Where I started'),
      block([span('I '), span('led', ['strong']), span(' teams.')]),
      block('Bolivia', { listItem: 'bullet', level: 1 }),
      block('Senegal', { listItem: 'bullet', level: 1 }),
      block([span('Coaching', ['l1'])], { markDefs: [{ _type: 'link', _key: 'l1', href: '/coaching' }] }),
    ]);
    expect(html).toBe(
      '<article><h2>Where I started</h2><p>I <strong>led</strong> teams.</p><ul><li>Bolivia</li><li>Senegal</li></ul><p><a href="/coaching">Coaching</a></p></article>',
    );
  });

  it('nests a deeper list inside its parent item, and numbers an ordered list', () => {
    const html = renderRichText([
      block('One', { listItem: 'number', level: 1 }),
      block('Inner', { listItem: 'bullet', level: 2 }),
      block('Two', { listItem: 'number', level: 1 }),
    ]);
    expect(html).toBe('<article><ol><li>One<ul><li>Inner</li></ul></li><li>Two</li></ol></article>');
  });

  it('draws a block quote, a divider and an italic span', () => {
    const html = renderRichText([
      block('A quotation.', { style: 'blockquote' }),
      block('And a second paragraph.', { style: 'blockquote' }),
      divider(),
      block([span('slanted', ['em'])]),
    ]);
    expect(html).toBe('<article><blockquote><p>A quotation.</p><p>And a second paragraph.</p></blockquote><hr><p><em>slanted</em></p></article>');
  });

  it('escapes HTML typed into the text, but leaves apostrophes alone', () => {
    const html = renderRichText([block('A <script>alert(1)</script> "test" & it\'s')]);
    expect(html).toBe('<article><p>A &lt;script&gt;alert(1)&lt;/script&gt; &quot;test&quot; &amp; it\'s</p></article>');
  });

  it('keeps runs of spaces as they are', () => {
    expect(renderRichText([block('a  b')])).toBe('<article><p>a  b</p></article>');
  });

  it('draws a line break', () => {
    expect(renderRichText([block('a\nb')])).toBe('<article><p>a<br>b</p></article>');
  });

  it('can draw blog text the way Astro did: heading ids, self-closed breaks, escaped apostrophes', () => {
    const html = renderRichText(
      [heading(2, 'The anatomy of the cuts'), heading(2, 'The anatomy of the cuts'), block("it's\nx"), divider()],
      { blog: true },
    );
    expect(html).toBe(
      '<article><h2 id="the-anatomy-of-the-cuts">The anatomy of the cuts</h2><h2 id="the-anatomy-of-the-cuts-1">The anatomy of the cuts</h2><p>it&#39;s<br/>x</p><hr/></article>',
    );
  });

  it('refuses an unknown block type rather than dropping it', () => {
    expect(() => renderRichText([{ _type: 'mystery', _key: 'x' } as any])).toThrow(/mystery/);
  });
});

describe('Story page body', () => {
  it('is rich text that renders to paragraphs', async () => {
    const story = await getPage('story');
    // Stand-ins for any images in the text (the real versions come from the build)
    const images = Object.fromEntries(imageSources(story.body).map((id) => [id, { src: id, width: 1, height: 1 }]));
    expect(renderRichText(story.body, { images })).toMatch(/<p>\S/);
  });
});

describe('inline images in rich text', () => {
  const asset = 'image-4c06c230e4d03eb0d339bcd7242007a2cd8013e7-1200x760-svg';
  const blocks = [block('Before'), inlineImage(asset, 'Hannah in Dakar'), block('After')];

  it('finds the images in the text, by asset id', () => {
    expect(imageSources(blocks)).toEqual([asset]);
  });

  it('renders each image in its own paragraph with its optimised version and description', () => {
    const html = renderRichText(blocks, {
      images: {
        [asset]: {
          src: '/_astro/dakar.abc.webp',
          srcset: '/_astro/dakar.640.webp 640w, /_astro/dakar.1280.webp 1280w',
          width: 1280,
          height: 853,
        },
      },
    });
    expect(html).toBe(
      '<article><p>Before</p><p><img src="/_astro/dakar.abc.webp" srcset="/_astro/dakar.640.webp 640w, /_astro/dakar.1280.webp 1280w" sizes="(min-width: 1000px) 632px, 100vw" width="1280" height="853" alt="Hannah in Dakar" loading="lazy" decoding="async"></p><p>After</p></article>',
    );
  });

  it('leaves out srcset and sizes for a drawing, and adds a title when there is one', () => {
    const html = renderRichText([inlineImage(asset, 'Map', 'The map')], { images: { [asset]: { src: '/m.svg', width: 1200, height: 760 } } });
    expect(html).toBe('<article><p><img src="/m.svg" width="1200" height="760" alt="Map" title="The map" loading="lazy" decoding="async"></p></article>');
  });

  it('draws a blog image in Astro\'s attribute order', () => {
    const html = renderRichText([inlineImage(asset, 'Map')], { blog: true, images: { [asset]: { src: '/m.webp', srcset: '/m.webp 640w', width: 1600, height: 1066 } } });
    expect(html).toBe('<article><p><img src="/m.webp" alt="Map" loading="lazy" decoding="async" width="1600" height="1066"></p></article>');
  });

  it('puts a credit under the photo, as the figure caption', () => {
    const html = renderRichText([inlineImage(asset, 'Map', undefined, '© Jane & Co')], { images: { [asset]: { src: '/m.svg', width: 1200, height: 760 } } });
    expect(html).toBe(
      '<article><figure class="rt-photo"><img src="/m.svg" width="1200" height="760" alt="Map" loading="lazy" decoding="async"><figcaption class="photo-credit">© Jane &amp; Co</figcaption></figure></article>',
    );
  });

  it('puts a credit under a blog photo too', () => {
    const html = renderRichText([inlineImage(asset, 'Map', undefined, 'Photo: Jane')], { blog: true, images: { [asset]: { src: '/m.webp', width: 1600, height: 1066 } } });
    expect(html).toBe(
      '<article><figure class="rt-photo"><img src="/m.webp" alt="Map" loading="lazy" decoding="async" width="1600" height="1066"><figcaption class="photo-credit">Photo: Jane</figcaption></figure></article>',
    );
  });

  it('draws a photo whose credit is blank exactly as one with no credit', () => {
    const html = renderRichText([inlineImage(asset, 'Map', undefined, '   ')], { images: { [asset]: { src: '/m.svg', width: 1200, height: 760 } } });
    expect(html).toBe('<article><p><img src="/m.svg" width="1200" height="760" alt="Map" loading="lazy" decoding="async"></p></article>');
  });

  it('refuses to output an image that has no optimised version, naming the asset', () => {
    expect(() => renderRichText(blocks, {}, 'page-story-en')).toThrow(/image-4c06c230.*page-story-en|page-story-en.*image-4c06c230/s);
  });
});
