import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://andresduque.github.io',
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
