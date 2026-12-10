import type { APIRoute } from 'astro';

// Static endpoints retain the exact .html filenames on GitHub Pages.
// Astro's directory-format redirects would create .html/index.html instead.
export function getStaticPaths() {
  return [
    ['blog.html', '/blog/'],
    ['expat/2020/11/25/La-vie-en-Suisse.html', '/blog/la-vie-en-suisse/'],
    ['welcome/2021/01/10/Hey-there!-Welcome-to-my-blog.html', '/blog/hey-there-welcome-to-my-blog/'],
    ['welcome/2020/01/09/Hey-there!-Welcome-to-my-blog.html', '/blog/hey-there-welcome-to-my-blog/'],
  ].map(([legacy, destination]) => ({ params: { legacy }, props: { destination } }));
}

export const GET: APIRoute = ({ props, site }) => {
  const destination = props.destination as string;
  const canonical = new URL(destination, site);
  return new Response(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <meta http-equiv="refresh" content="0;url=${destination}">
    <link rel="canonical" href="${canonical}">
    <title>Page moved — Andrés Duque</title>
  </head>
  <body><main><h1>This page has moved.</h1><p><a href="${destination}">Continue to the new page</a>.</p></main></body>
</html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
};
