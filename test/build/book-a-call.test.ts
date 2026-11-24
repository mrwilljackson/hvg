import { describe, expect, it } from 'vitest';
import { embeddedPool, page } from './helpers';

const html = page('/book-a-call');
const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';

describe('book a call page', () => {
  it('has the four options as radio cards', () => {
    const labels = [...main.matchAll(/role="radio"[\s\S]*?<span class="option__label[^"]*"[^>]*>([^<]+)</g)].map((m) => m[1].trim());
    expect(labels).toEqual(['Coaching', 'Discovery call', 'Facilitation', 'Consulting']);
  });

  it('has no form fields or reset button', () => {
    expect(main).not.toMatch(/<input/);
    expect(main).not.toMatch(/>\s*Reset\s*</);
  });

  it('includes the fallback message for missing Calendly links', () => {
    expect(main).toContain('Online booking is opening soon');
  });

  it('rotates through every quote except the home feature', () => {
    expect(embeddedPool(main)).toHaveLength(10);
  });
});

describe('Calendly stand-in mockup', () => {
  it('is switched off in the production build', () => {
    expect(main).toContain('data-booking');
    expect(main).not.toContain('data-mock="true"');
  });
});
