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
    expect(renderRichText(story.body.node)).toMatch(/<p>\S/);
  });
});
