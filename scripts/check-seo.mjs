import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

const root = resolve('dist');
const origin = 'https://andresduque.github.io';
const files = await readdir(root, { recursive: true });
const titles = new Set();
let pages = 0;
let articles = 0;
for (const file of files.filter((file) => file.endsWith('.html'))) {
  const html = await readFile(resolve(root, file), 'utf8');
  // Search Console ownership files are plain-text tokens, not site pages.
  if (/^google[a-f0-9]+\.html$/.test(file)) {
    assert.equal(html.trim(), `google-site-verification: ${file}`);
    continue;
  }
  if (/<meta[^>]+http-equiv="refresh"/i.test(html)) continue;
  const route = '/' + file.replaceAll('\\', '/').replace(/index\.html$/, '');
  const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) =>
    Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value])));
  const meta = (key) => metas.find((item) => item.name === key || item.property === key)?.content;
  const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/)?.[1];
  assert.equal(canonical, origin + route, `${file}: canonical`);
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
  assert.ok(title && !titles.has(title), `${file}: unique title`);
  titles.add(title);
  assert.ok(meta('description')?.length > 30, `${file}: description`);
  assert.equal(meta('og:url'), canonical);
  assert.equal(meta('og:title'), title);
  assert.equal(meta('twitter:card'), 'summary_large_image');
  const image = new URL(meta('og:image'));
  assert.equal(image.origin, origin);
  await access(resolve(root, '.' + image.pathname));
  const dimensions = await sharp(resolve(root, '.' + image.pathname)).metadata();
  assert.equal(Number(meta('og:image:width')), dimensions.width);
  assert.equal(Number(meta('og:image:height')), dimensions.height);
  assert.ok(meta('og:image:alt'));
  const noindex = ['/tags/', '/categories/', '/404.html'].includes(route);
  assert.equal(meta('robots')?.includes('noindex'), noindex, `${file}: indexing`);
  const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
  if (!noindex) {
    assert.ok(json, `${file}: structured data`);
    const { ['@graph']: graph } = JSON.parse(json);
    const person = graph.find((item) => item['@type'] === 'Person');
    assert.equal(person.url, origin + '/about/');
    assert.ok(graph.some((item) => item['@type'] === 'WebSite'));
    if (route === '/about/') assert.ok(graph.some((item) => item['@type'] === 'ProfilePage'));
    if (route.startsWith('/blog/') && route !== '/blog/') {
      const article = graph.find((item) => item['@type'] === 'BlogPosting');
      assert.ok(article, `${file}: article schema`);
      assert.equal(article.datePublished, meta('article:published_time'));
      assert.ok(html.includes(`datetime="${article.datePublished}"`), `${file}: visible date`);
      assert.equal(article.inLanguage, html.match(/<html lang="([^"]+)"/)?.[1]);
      assert.ok(graph.some((item) => item['@type'] === 'BreadcrumbList'));
      assert.ok(html.includes('rel="author"'));
      articles++;
    }
  } else assert.equal(json, undefined);
  pages++;
}
const sitemap = await readFile(resolve(root, 'sitemap-0.xml'), 'utf8');
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url);
assert.ok(locations.includes(origin + '/blog/resolve-git-merge-conflicts-neovim-confly/'));
for (const url of locations) {
  assert.equal(new URL(url).origin, origin);
  assert.ok(!/\/(tags|categories)\/|\.html$/.test(url), `Sitemap excludes ${url}`);
  await access(resolve(root, '.' + new URL(url).pathname, 'index.html'));
}
const feed = await readFile(resolve(root, 'feed.xml'), 'utf8');
assert.ok(feed.includes('/blog/resolve-git-merge-conflicts-neovim-confly/'));
const robots = await readFile(resolve(root, 'robots.txt'), 'utf8');
assert.ok(robots.includes(origin + '/sitemap-index.xml'));
assert.ok(articles >= 3);
console.log(`PASS: ${pages} pages, ${articles} articles; canonical URLs, metadata, image dimensions, JSON-LD, indexing, sitemap, RSS, and robots.`);
