import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site } from './src/data/site.ts';

export default defineConfig({
  site: site.url,
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap({
    filter: (url) => !['/tags/', '/categories/', '/404/', '/404.html'].includes(new URL(url).pathname),
  })],
});
