// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { pickRandom, testimonialPools } from '../../src/lib/testimonials';
import { initRandomTestimonial } from '../../src/scripts/random-testimonial';
import type { Testimonial } from '../../src/lib/content';

const t = (slug: string, homeFeature: boolean, reviewsPage: boolean): Testimonial => ({
  id: `testimonial-en-${slug}`,
  slug,
  name: slug.toUpperCase(),
  role: 'Role',
  quote: `Quote ${slug}`,
  homeFeature,
  reviewsPage,
});
const A = t('a', true, false);
const B = t('b', false, true);
const C = t('c', true, true);
const D = t('d', false, false);

describe('testimonialPools', () => {
  it('splits testimonials into home, reviews and other pools', () => {
    const pools = testimonialPools([A, B, C, D]);
    expect(pools.home).toEqual([A, C]);
    expect(pools.reviews).toEqual([B, C]);
    expect(pools.other).toEqual([B, D]);
  });

  it('leaves other pages with nothing when every quote is a home feature', () => {
    expect(testimonialPools([A, C]).other).toEqual([]);
  });
});

describe('pickRandom', () => {
  it('returns undefined for an empty list', () => {
    expect(pickRandom([], () => 0.5)).toBeUndefined();
  });
  it('uses the random number to choose', () => {
    expect(pickRandom(['x', 'y', 'z'], () => 0.99)).toBe('z');
    expect(pickRandom(['x', 'y', 'z'], () => 0)).toBe('x');
  });
});

function mount(pool: Testimonial[]) {
  const first = pool[0];
  document.body.innerHTML = `
    <figure data-random-testimonial>
      <blockquote data-quote>“${first.quote}”</blockquote>
      <figcaption data-cite>${first.name}, ${first.role}</figcaption>
      <script type="application/json">${JSON.stringify(pool.map(({ quote, name, role }) => ({ quote, name, role })))}</script>
    </figure>`;
  return document.querySelector<HTMLElement>('[data-random-testimonial]')!;
}

describe('initRandomTestimonial', () => {
  it('swaps in a randomly chosen quote', () => {
    const root = mount([B, C, D]);
    initRandomTestimonial(root, () => 0.99);
    expect(root.querySelector('[data-quote]')!.textContent).toBe('“Quote d”');
    expect(root.querySelector('[data-cite]')!.textContent).toBe('D, Role');
  });

  it('leaves a single-quote pool as rendered', () => {
    const root = mount([A]);
    initRandomTestimonial(root, () => 0.99);
    expect(root.querySelector('[data-quote]')!.textContent).toBe('“Quote a”');
  });
});
