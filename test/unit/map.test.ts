import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const FR_MAP = 'src/assets/content/fr/pages/story/work-map.svg';

describe('French work map', () => {
  it('is a French drawing, with outlined labels for desktop and phone', () => {
    const svg = readFileSync(FR_MAP, 'utf8');
    expect(svg).toMatch(/<title id="map-title">Carte /);
    expect(svg).not.toMatch(/<text\b/);
    expect(svg).toContain('class="desk"');
    expect(svg).toContain('class="phone"');
    expect(svg).not.toBe(readFileSync('src/assets/content/pages/story/work-map.svg', 'utf8'));
  });

  it('is the map shown on the French My story page', () => {
    expect(readFileSync('src/content/fr/pages/story.yaml', 'utf8')).toContain(`(/${FR_MAP})`);
  });
});
