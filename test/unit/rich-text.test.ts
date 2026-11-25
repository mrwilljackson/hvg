import Markdoc from '@markdoc/markdoc';
import { describe, expect, it } from 'vitest';
import { renderRichText } from '../../src/lib/rich-text';
import { getPage } from '../../src/lib/content';

const render = (src: string) => renderRichText(Markdoc.parse(src));

describe('renderRichText', () => {
  it('turns headings, bold, lists and links into HTML', () => {
    const html = render('## Where I started\n\nI **led** teams.\n\n- Bolivia\n- Senegal\n\n[Coaching](/coaching)');
    expect(html).toContain('<h2>Where I started</h2>');
    expect(html).toContain('<strong>led</strong>');
    expect(html).toMatch(/<ul>\s*<li>Bolivia<\/li>/);
    expect(html).toContain('<a href="/coaching">Coaching</a>');
  });

  it('escapes HTML typed into the text', () => {
    expect(render('A <script>alert(1)</script> test')).not.toContain('<script>');
  });
});

describe('Story page body', () => {
  it('is rich text that renders to paragraphs', async () => {
    const story = await getPage('story');
    // Stand-ins for any images in the text (the real versions come from the build)
    const images = Object.fromEntries(imageSources(story.body.node).map((p) => [p, { src: p, width: 1, height: 1 }]));
    expect(renderRichText(story.body.node, { images })).toMatch(/<p>\S/);
  });
});

import { imageSources } from '../../src/lib/rich-text';

describe('inline images in rich text', () => {
  const src = 'Before\n\n![Hannah in Dakar](/src/assets/content/pages/story/dakar.jpg)\n\nAfter';

  it('finds the images in the text', () => {
    expect(imageSources(Markdoc.parse(src))).toEqual(['/src/assets/content/pages/story/dakar.jpg']);
  });

  it('renders each image with its optimised version and description', () => {
    const html = renderRichText(Markdoc.parse(src), { images: {
      '/src/assets/content/pages/story/dakar.jpg': {
        src: '/_astro/dakar.abc.webp',
        srcset: '/_astro/dakar.640.webp 640w, /_astro/dakar.1280.webp 1280w',
        width: 1280,
        height: 853,
      },
    } });
    expect(html).toContain('src="/_astro/dakar.abc.webp"');
    expect(html).toContain('srcset="/_astro/dakar.640.webp 640w, /_astro/dakar.1280.webp 1280w"');
    expect(html).toContain('alt="Hannah in Dakar"');
    expect(html).toContain('loading="lazy"');
    expect(html).not.toContain('/src/assets/');
  });

  it('refuses to output an image that has no optimised version, naming the file', () => {
    expect(() => renderRichText(Markdoc.parse(src), {})).toThrow(/dakar\.jpg/);
  });
});
