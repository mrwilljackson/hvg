import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('Keystatic blog date field', () => {
  it('tells Hannah that future-dated posts appear at the next rebuild, not on the date', () => {
    const src = readFileSync('keystatic.config.ts', 'utf8');
    const date = src.match(/date: fields\.date\(\{[\s\S]*?\}\),/)?.[0] ?? '';
    expect(date).toMatch(/description:[^\n]*next time the site is (re)?built/i);
  });
});
