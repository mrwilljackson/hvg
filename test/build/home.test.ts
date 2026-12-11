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

  it('has book a call buttons without a preselected option, outside the book a call box', () => {
    const outside = main.replace(/<aside class="rt-cta[\s\S]*?<\/aside>/g, '');
    const booking = hrefs(outside).filter((h) => h.startsWith('/book-a-call'));
    expect(booking.length).toBeGreaterThan(0);
    expect(booking.every((h) => h === '/book-a-call')).toBe(true);
  });

  it('shows the book a call box from the blog straight after the field experience panel', () => {
    const at = (marker: string) => main.indexOf(marker);
    const box = main.match(/<aside class="rt-cta[\s\S]*?<\/aside>/)?.[0] ?? '';
    expect(box).toContain('Interested to journey together?');
    expect(hrefs(box)).toEqual(['/book-a-call?type=discovery']);
    expect(at('class="rt-cta')).toBeGreaterThan(at('home-experience'));
    expect(at('class="rt-cta')).toBeLessThan(at('href="/faq"'));
  });

  it('runs review, field experience, book a call box, FAQ cards, service cards, then the benefits at the end', () => {
    const at = (marker: string) => main.indexOf(marker);
    const order = [
      at('class="testimonial'),
      at('home-experience'),
      at('class="rt-cta'),
      at('href="/faq"'),
      at('href="/consulting"'),
      at('class="benefits__heading'),
      at('latest-posts'),
    ];
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // Nothing else comes after the latest posts box
    expect(main.slice(at('latest-posts')).match(/<section/g)).toBeNull();
  });

  describe.each([
    ['/', '/blog', 'See all blog posts'],
    ['/fr/', '/fr/blog', 'Voir tous les articles du blog'],
  ])('latest posts box on %s', (home, blog, allLabel) => {
    const homeMain = page(home).match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
    const box = homeMain.match(/<div class="rt-cta[^"]*latest-posts[\s\S]*?<\/div>/)?.[0] ?? '';
    const newest = hrefs(page(blog).match(/<main[\s\S]*<\/main>/)?.[0] ?? '').filter((h) => h.startsWith(`${blog}/`));

    it('is styled as the book a call box, with no old benefit lines', () => {
      expect(box).toMatch(/class="rt-cta fabric-strip-left latest-posts"/);
      expect(homeMain).not.toContain('benefits__line');
    });

    it('links up to the three newest posts by title, then the blog page as an orange button', () => {
      expect(newest.length).toBeGreaterThan(0);
      expect(hrefs(box)).toEqual([...newest.slice(0, 3), blog]);
      const all = box.match(/<a class="button button--orange latest-posts__all"[^>]*>([^<]*)<\/a>/)?.[1];
      expect(all).toBe(allLabel);
    });

    it('bullets each post with the post icon, hidden from screen readers', () => {
      const items = box.match(/<li[^>]*>[\s\S]*?<\/li>/g) ?? [];
      expect(items.length).toBe(Math.min(newest.length, 3));
      for (const item of items) {
        expect(item).toMatch(/<img [^>]*src="[^"]*post-icon[^"]*\.svg"[^>]*>/);
        expect(item).toMatch(/<img [^>]*alt=""/);
        expect(item).toMatch(/<img [^>]*aria-hidden="true"/);
        expect(item).toMatch(/class="latest-posts__post"/);
      }
    });

    it('styles the post titles as ordinary links, in the teal and underline used across the site', () => {
      const rule = page(home).match(/\.latest-posts__post\[[^\]]+\]\{([^}]*)\}/)?.[1] ?? '';
      expect(rule).not.toBe('');
      expect(rule).not.toMatch(/color|text-decoration/);
    });
  });

  it('marks the benefits section as the last one, so it adds no space above the footer', () => {
    expect(main).toMatch(/<section class="section home-benefits[^"]*"[^>]*>\s*<div class="container[^"]*"[^>]*>\s*<hr class="rule"[^>]*>\s*<h2 class="benefits__heading/);
    expect(page('/')).toMatch(/\.home-benefits\[[^\]]+\]\{padding-bottom:0\}|\.home-benefits\[[^\]]+\] \{\s*padding-bottom:\s*0/);
  });

  it('puts a rule above the book a call box, as above every other section', () => {
    expect(main).toMatch(/<hr class="rule"[^>]*>\s*<div class="grid home-cta/);
  });

  it('runs the field experience heading across the photo and the text', () => {
    const panel = main.match(/home-experience[\s\S]*?<\/section>/)?.[0] ?? '';
    expect(panel).toContain('photo-text--heading-across');
    expect(panel).toMatch(/<h2 class="photo-text__heading/);
  });

  it('keeps the field experience panel to the middle ten columns, like the review and book a call box', () => {
    expect(main).toMatch(/<div class="grid home-experience[^"]*"[^>]*>\s*<div class="center-10[^"]*"[^>]*>\s*<div class="photo-text/);
  });

  it('shows the intro and experience photos as optimised images', () => {
    expect((main.match(/<img[^>]+src="https:\/\/cdn\.sanity\.io\/images\/[^"]+auto=format/g) ?? []).length).toBe(2);
  });
});
