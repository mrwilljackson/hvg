import { describe, expect, it } from 'vitest';
import { exists, page } from './helpers';

describe('static build', () => {
  it('builds the home page with an English html element', () => {
    expect(page('/')).toContain('<html lang="en"');
  });
  it('does not ship the Keystatic admin', () => {
    expect(exists('keystatic')).toBe(false);
  });
});
