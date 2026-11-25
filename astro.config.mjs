// @ts-check
import { defineConfig } from 'astro/config';
import markdoc from '@astrojs/markdoc';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import { ROUTES, canonicalPath } from './src/lib/i18n.ts';

// Keystatic (local mode) only runs under `astro dev`. Production builds are
// fully static with no /keystatic admin route.
const isDev = process.argv.includes('dev');

const SITE = 'https://www.hannahgibbin.com';
/** @param {string} path */
const trim = (path) => path.replace(/\/$/, '') || '/';

// Each fixed page lists both language versions in the sitemap (blog posts carry theirs in the page head)
const ALTERNATES = new Map();
for (const route of Object.values(ROUTES)) {
  const links = [
    { lang: 'en', url: new URL(canonicalPath(route.en), SITE).href },
    { lang: 'fr', url: new URL(canonicalPath(route.fr), SITE).href },
  ];
  ALTERNATES.set(trim(route.en), links);
  ALTERNATES.set(trim(route.fr), links);
}

export default defineConfig({
  site: SITE,
  integrations: [markdoc(), sitemap({
      serialize(item) {
        const links = ALTERNATES.get(trim(new URL(item.url).pathname));
        return links ? { ...item, links } : item;
      },
    }), ...(isDev ? [react(), keystatic()] : [])],
});
