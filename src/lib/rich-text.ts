import Markdoc, { type Node } from '@markdoc/markdoc';

/**
 * Render rich text saved by Keystatic's formatting toolbar to HTML (text is escaped).
 *
 * Keystatic bundles Markdoc 0.4, the site uses 0.5; their syntax trees have the
 * same shape, so the node is accepted structurally rather than by class.
 */
export function renderRichText(node: { type: string }): string {
  return Markdoc.renderers.html(Markdoc.transform(node as unknown as Node));
}
