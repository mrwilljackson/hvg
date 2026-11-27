/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    environment: 'node',
    env: { CONTENT_SNAPSHOT: '1' },
    exclude: ['**/node_modules/**', 'studio/**'],
  },
});
