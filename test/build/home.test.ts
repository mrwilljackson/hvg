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
    const booking = hrefs(main).filter((h) => h.startsWith('/book-a-call'));
    expect(booking.length).toBeGreaterThan(0);
    expect(booking.every((h) => h === '/book-a-call')).toBe(true);
  });

  it('runs review, field experience, FAQ cards, service cards, then the benefits at the end', () => {
    const at = (marker: string) => main.indexOf(marker);
    const order = [
      at('class="testimonial'),
      at('class="home-experience'),
      at('href="/faq"'),
      at('href="/consulting"'),
      at('class="benefits__heading'),
      at('class="benefits__lines'),
    ];
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // Nothing else comes after the benefits lines
    expect(main.slice(at('class="benefits__lines')).match(/<section/g)).toBeNull();
  });

  it('shows the intro and experience photos as optimised images', () => {
    expect((main.match(/<img[^>]+src="https:\/\/cdn\.sanity\.io\/images\/[^"]+auto=format/g) ?? []).length).toBe(2);
  });
});
