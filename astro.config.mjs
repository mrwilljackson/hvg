// @ts-check
import { defineConfig } from 'astro/config';
import markdoc from '@astrojs/markdoc';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';

// Keystatic (local mode) only runs under `astro dev`. Production builds are
// fully static with no /keystatic admin route.
const isDev = process.argv.includes('dev');

export default defineConfig({
  site: 'https://www.hannahgibbin.com',
  integrations: [markdoc(), sitemap(), ...(isDev ? [react(), keystatic()] : [])],
});
