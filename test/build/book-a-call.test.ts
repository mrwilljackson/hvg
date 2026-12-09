import { describe, expect, it } from 'vitest';
import { embeddedPool, otherPoolSize, page } from './helpers';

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

  it('includes the fallback message for missing booking links', () => {
    expect(main).toContain('Online booking is opening soon');
  });

  it('has no fabric band along the bottom of the booking box', () => {
    const box = main.match(/<div class="booking[^"]*"[^>]*data-booking[\s\S]*?(?=<script|<\/main>)/)?.[0] ?? '';
    expect(box).toContain('data-embed');
    expect(box).not.toContain('fabric-band');
  });

  it('rotates through every quote except the home feature', async () => {
    expect(embeddedPool(main)).toHaveLength(await otherPoolSize());
  });
});

describe('booking calendar stand-in', () => {
  it('is switched off in the production build', () => {
    expect(main).toContain('data-booking');
    expect(main).not.toContain('data-mock="true"');
  });
});

describe('booking option icons', () => {
  it('uses the supplied icon for each option as a recolourable mask', () => {
    for (const option of ['coaching', 'discovery', 'facilitation', 'consulting']) {
      const card = main.match(new RegExp(`data-option="${option}"[\\s\\S]*?</button>`))?.[0] ?? '';
      expect(card).toMatch(new RegExp(`class="option__icon[^"]*"[^>]*--icon:\\s*url\\(/_astro/${option}\\.[^)]*\\.png\\)`));
    }
  });
  it('no longer draws the stand-in line icons', () => {
    expect(main).not.toMatch(/<svg[^>]*class="option__icon/);
  });
});
