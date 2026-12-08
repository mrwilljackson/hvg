import { describe, expect, it } from 'vitest';
import { embeddedPool, hrefs, otherPoolSize, page } from './helpers';

const html = page('/coaching');
const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
const fabricOf = (h: string) => h.match(/--fabric:\s*url\(([^)]+)\)/)?.[1];

describe('coaching page', () => {
  it('shows the page heading', () => {
    expect(main).toContain('Tailored Coaching for Sustainable Leadership');
  });

  it('marks coaching as the current menu item', () => {
    expect(html).toMatch(/<a[^>]*href="\/coaching"[^>]*aria-current="page"|<a[^>]*aria-current="page"[^>]*href="\/coaching"/);
  });

  it('uses its own fabric', () => {
    expect(fabricOf(html)).toBeTruthy();
    expect(fabricOf(html)).not.toBe(fabricOf(page('/')));
  });

  it('shows the four packages in order', () => {
    const order = [
      '90-day leadership transition programme',
      'Leadership coaching partnership',
      'One-off leadership breakthrough session',
      'Not sure which path is right for you?',
    ].map((h) => main.indexOf(h));
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('preselects coaching on three buttons and discovery on the last', () => {
    const links = hrefs(main);
    expect(links.filter((h) => h === '/book-a-call?type=coaching')).toHaveLength(3);
    expect(links.filter((h) => h === '/book-a-call?type=discovery')).toHaveLength(1);
  });

  it('rotates through every quote except the home feature', async () => {
    const pool = embeddedPool(main);
    expect(pool).toHaveLength(await otherPoolSize());
    expect(pool.some((q) => q.quote.startsWith('I was really surprised by how much clarity'))).toBe(false);
  });
});
