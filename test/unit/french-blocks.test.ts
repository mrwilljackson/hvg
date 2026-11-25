// @vitest-environment happy-dom
import Markdoc from '@markdoc/markdoc';
import { describe, expect, it, vi } from 'vitest';
import { bookCallTag, quoteTag, renderRichText, tagHtml } from '../../src/lib/rich-text';
import { initBookACall } from '../../src/scripts/book-a-call';
import { initRandomTestimonial } from '../../src/scripts/random-testimonial';
import type { Testimonial } from '../../src/lib/content';

const anne: Testimonial = {
  slug: 'anne-framework',
  name: 'Anne',
  role: 'Directrice pays, ONG internationale',
  quote: 'Le cadre que vous avez mis en place m’a beaucoup aidée.',
  homeFeature: false,
  reviewsPage: true,
  translated: true,
};

describe('blocks in French text', () => {
  it('sends the book a call button to the French booking page', () => {
    const html = tagHtml(bookCallTag({ text: 'Parlons-en.', buttonLabel: 'prendre rendez-vous', booking: 'coaching' }, 'fr'));
    expect(html).toContain('href="/fr/prendre-rendez-vous?type=coaching"');
  });

  it('falls back to French button wording when the label is empty', () => {
    const html = tagHtml(bookCallTag({ text: 'Parlons-en.', buttonLabel: '', booking: 'none' }, 'fr'));
    expect(html).toContain('>prendre rendez-vous</a>');
    expect(tagHtml(bookCallTag({ text: 'Hi', buttonLabel: '', booking: 'none' }))).toContain('>book a call here</a>');
  });

  it('notes a translated quote, and only a translated one', () => {
    expect(tagHtml(quoteTag(anne, 'fr'))).toContain('Traduit de l’anglais'.replace('’', "'"));
    expect(tagHtml(quoteTag({ ...anne, translated: false }, 'fr'))).not.toContain('Traduit');
  });

  it('names the French list when a French quote points at a testimonial it lacks', () => {
    const node = Markdoc.parse('{% quote testimonial="missing-one" /%}');
    expect(() => renderRichText(node, { lang: 'fr', testimonials: {} })).toThrow(/French testimonials/);
  });
});

describe('French booking box', () => {
  function mount() {
    document.body.innerHTML = `
      <div data-booking data-failed-message="Le calendrier ne s'est pas chargé." data-failed-link="L'ouvrir sur Calendly">
        <button type="button" role="radio" data-option="coaching" data-url="https://calendly.com/fr-c">c</button>
        <button type="button" role="radio" data-option="discovery" data-url="https://calendly.com/en-d" data-english="true">d</button>
        <p data-english-note hidden>Le calendrier ci-dessous est en anglais.</p>
        <div data-embed></div>
        <p data-fallback hidden>Bientôt.</p>
      </div>`;
    return document.querySelector<HTMLElement>('[data-booking]')!;
  }
  const note = (root: HTMLElement) => root.querySelector<HTMLElement>('[data-english-note]')!;

  it('says the calendar is in English when the option uses the English link', () => {
    const root = mount();
    initBookACall(root, '?type=discovery', vi.fn());
    expect(note(root).hidden).toBe(false);
  });

  it('hides the note for an option with its own French link', () => {
    const root = mount();
    initBookACall(root, '?type=coaching', vi.fn());
    expect(note(root).hidden).toBe(true);
  });
});

describe('random quote in French', () => {
  it('shows the translation note only on a translated quote', () => {
    document.body.innerHTML = `
      <figure data-random-testimonial>
        <blockquote data-quote></blockquote><figcaption data-cite></figcaption>
        <span data-translated hidden>Traduit de l'anglais</span>
        <script type="application/json">${JSON.stringify([
          { quote: 'Un', name: 'A', role: null, translated: true },
          { quote: 'Deux', name: 'B', role: null, translated: false },
        ])}</script>
      </figure>`;
    const root = document.querySelector<HTMLElement>('[data-random-testimonial]')!;
    initRandomTestimonial(root, () => 0);
    expect(root.querySelector<HTMLElement>('[data-translated]')!.hidden).toBe(false);
    initRandomTestimonial(root, () => 0.99);
    expect(root.querySelector<HTMLElement>('[data-translated]')!.hidden).toBe(true);
  });
});
