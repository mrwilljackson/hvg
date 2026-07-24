// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// https://astro.build/config
// Output stays default `static` (holding page is prerendered).
// The Vercel adapter lets the single API route opt into server rendering
// via `export const prerender = false`.
export default defineConfig({
  adapter: vercel(),
});
