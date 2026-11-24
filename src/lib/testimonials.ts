import type { Testimonial } from './content';

/**
 * home:    quotes ticked "Home page feature"
 * reviews: quotes ticked "Reviews page"
 * other:   every quote not ticked for the home page (used on all other pages)
 */
export function testimonialPools(all: Testimonial[]) {
  return {
    home: all.filter((t) => t.homeFeature),
    reviews: all.filter((t) => t.reviewsPage),
    other: all.filter((t) => !t.homeFeature),
  };
}

export function pickRandom<T>(items: readonly T[], rand: () => number = Math.random): T | undefined {
  if (items.length === 0) return undefined;
  return items[Math.min(items.length - 1, Math.floor(rand() * items.length))];
}
