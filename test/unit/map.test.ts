import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const EN_MAP = 'scripts/map/out/en.svg';
const FR_MAP = 'scripts/map/out/fr.svg';

describe('French work map', () => {
  it('is a French drawing, with outlined labels for desktop and phone', () => {
    const svg = readFileSync(FR_MAP, 'utf8');
    expect(svg).toMatch(/<title id="map-title">Carte /);
    expect(svg).not.toMatch(/<text\b/);
    expect(svg).toContain('class="desk"');
    expect(svg).toContain('class="phone"');
    expect(svg).not.toBe(readFileSync(EN_MAP, 'utf8'));
  });
});
