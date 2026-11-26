import path from 'node:path';

const TYPES: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

/** The MIME type to upload a file with. A stream carries no name Sanity could sniff, so an unmapped extension is an error. */
export function contentTypeFor(file: string): string {
  const type = TYPES[path.extname(file).toLowerCase()];
  if (!type) throw new Error(`No content type known for "${file}"; add its extension to scripts/sanity/content-type.ts`);
  return type;
}
