// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

// /blog stays out of the sitemap (and is noindex) until at least one post is published
const hasPosts = readdirSync('./src/content/blog').some((f) => f.endsWith('.md') && !/^draft:\s*true/m.test(readFileSync(`./src/content/blog/${f}`, 'utf8')));

export default defineConfig({
  site: 'https://fiblee.com',
  integrations: [sitemap({ filter: (page) => !page.includes('/docs') && (hasPosts || !page.includes('/blog')), lastmod: new Date() })],
  compressHTML: true,
  build: { inlineStylesheets: 'auto' },
  vite: {
    // the hero scene is imported lazily; pre-bundle its libraries so the dev server never serves a stale copy
    optimizeDeps: { include: ['three', 'lenis', 'three/examples/jsm/postprocessing/EffectComposer.js', 'three/examples/jsm/postprocessing/RenderPass.js', 'three/examples/jsm/postprocessing/UnrealBloomPass.js', 'three/examples/jsm/postprocessing/OutputPass.js', 'three/examples/jsm/postprocessing/ShaderPass.js'] },
    build: {
      rollupOptions: {
        output: { manualChunks: { three: ['three'] } },
      },
    },
  },
});
