import { describe, expect, it } from 'vitest';
import { page } from './helpers';

const firstPhotoText = (route: string) => page(route).match(/<div class="photo-text[^"]*"/)?.[0] ?? '';

describe('hero photo overlap', () => {
  it('pulls the home intro photo up into the hero', () => {
    expect(firstPhotoText('/')).toContain('photo-text--overlap');
  });
  it('pulls the coaching intro photo up into the hero', () => {
    expect(firstPhotoText('/coaching')).toContain('photo-text--overlap');
  });
});
