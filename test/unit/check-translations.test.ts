import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript script
import { missingTranslations } from '../../scripts/check-translations.mjs';

function fixture(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), 'translations-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe('missingTranslations', () => {
  it('lists an English entry with no French version', () => {
    const root = fixture({
      'pages/home.yaml': 'a: 1\n',
      'fr/pages/home.yaml': 'a: 1\n',
      'faqs/how.yaml': 'q: 1\n',
      'testimonials/anne.yaml': 'q: 1\n',
      'fr/testimonials/anne.yaml': 'q: 1\n',
      'posts/hello.mdoc': '---\ntitle: Hello\ndraft: false\n---\nHi\n',
      'posts/paired.mdoc': '---\ntitle: Paired\ndraft: false\n---\nHi\n',
      'posts/draft.mdoc': '---\ntitle: Draft\ndraft: true\n---\nHi\n',
      'fr/posts/apparie.mdoc': '---\ntranslationOf: paired\ntitle: Apparié\ndraft: false\n---\nSalut\n',
    });
    expect(missingTranslations(root)).toEqual(['faqs/how.yaml has no French version', 'posts/hello.mdoc has no French version']);
  });

  it('finds nothing missing in the real content', () => {
    expect(missingTranslations('src/content')).toEqual([]);
  });
});
