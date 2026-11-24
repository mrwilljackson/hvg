import { describe, expect, it } from 'vitest';
import { getFabric, getPage, getSettings, getTestimonials } from '../../src/lib/content';

describe('content helpers', () => {
  it('reads the home page singleton', async () => {
    const home = await getPage('home');
    expect(home.heroLine1).toBe('Your work matters…');
  });

  it('falls back to the default fabric from settings', async () => {
    const settings = await getSettings();
    const fabric = await getFabric();
    expect(fabric.slug).toBe(settings.defaultFabric);
    expect(fabric.tile).toBe((await getFabric(settings.defaultFabric)).tile);
  });

  it('returns testimonials with their slugs', async () => {
    const all = await getTestimonials();
    expect(all.length).toBeGreaterThan(0);
    expect(all[0]).toHaveProperty('slug');
    expect(all[0]).toHaveProperty('quote');
  });
});
