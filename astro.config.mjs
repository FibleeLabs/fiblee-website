// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://fiblee.com',
  compressHTML: true,
  build: { inlineStylesheets: 'auto' },
  vite: {
    build: {
      rollupOptions: {
        output: { manualChunks: { three: ['three'] } },
      },
    },
  },
});
