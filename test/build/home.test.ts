import { describe, expect, it } from 'vitest';
import { embeddedPool, hrefs, page } from './helpers';

const html = page('/');
const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';

describe('home page', () => {
  it('shows the two-line heading', () => {
    expect(main).toContain('Your work matters…');
    expect(main).toContain('So do you.');
  });

  it('shows only the home feature quote', () => {
    expect(main).toContain('I was really surprised by how much clarity');
    expect(main).not.toContain('It felt like exhaling');
    expect(main).not.toContain('From the first meeting');
    expect(embeddedPool(main)).toHaveLength(0);
  });

  it('links the cards to the FAQ, consulting and facilitation pages', () => {
    const links = hrefs(main);
    expect(links.filter((h) => h === '/faq')).toHaveLength(2);
    expect(links).toContain('/consulting');
    expect(links).toContain('/facilitation');
  });

  it('has book a call buttons without a preselected option', () => {
    expect(hrefs(main).filter((h) => h === '/book-a-call')).toHaveLength(2);
  });

  it('puts the field experience panel straight after the review, before the benefits', () => {
    const at = (marker: string) => main.indexOf(marker);
    const quote = at('class="testimonial');
    const experience = at('class="home-experience');
    const benefits = at('class="benefits__lines');
    expect(quote).toBeGreaterThan(-1);
    expect(experience).toBeGreaterThan(quote);
    expect(benefits).toBeGreaterThan(experience);
  });

  it('shows the intro and experience photos as optimised images', () => {
    expect((main.match(/<img[^>]+src="https:\/\/cdn\.sanity\.io\/images\/[^"]+auto=format/g) ?? []).length).toBe(2);
  });
});
