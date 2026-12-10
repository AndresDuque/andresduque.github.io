# Andrés Duque — portfolio

A static Astro website at **https://andresduque.github.io**. Software engineering
portfolio, a Confly project showcase, and a Markdown blog.

## Development

Use Node.js 24 LTS and npm.

```sh
npm ci
npm run dev
```

```sh
npm run check
npm run build
npm run preview
```

## Content

- `src/data/site.ts`: profile, contact links, and Confly metadata.
- `src/pages/index.astro`: homepage introduction and current focus.
- `src/pages/about.astro`: background and personal introduction.
- `src/pages/projects/confly.astro`: Confly project details.
- `src/content/blog/*.md`: posts, validated by `src/content.config.ts`.
- `src/styles/global.css`: design tokens, typography, and responsive layouts.
- `public/images/`: original photos, preserving their existing URLs.
- `src/assets/confly.png`: screenshot from the Confly repository's
  `docs/screenshots/three-pane.png`.

New blog posts use the filename as their URL slug:

```yaml
---
title: "A new post"
description: "A short summary."
date: 2026-12-10T12:00:00Z
tags: [engineering]
categories: [engineering]
lang: en
---
```

Dates are rendered in UTC to avoid differences between development and CI.
The welcome post retains its frontmatter publication date (10 January 2021),
which differed from its old Jekyll filename.

The original English and French posts are retained as archived writing. The
French article uses a responsive photo gallery with links to full-size originals.
Tags, categories, RSS (`/feed.xml`), sitemap, and a custom 404 are generated.
`src/pages/[...legacy].ts` maps the old blog listing and dated post URLs to the new pages.
GitHub Pages serves these redirects as static HTML redirects, not HTTP 301s.

## Deployment

`.github/workflows/deploy.yml` checks and builds pull requests, then builds and
deploys pushes to `main` using GitHub Pages artifacts. It can also be triggered
manually on `main`. Pull requests and other branches cannot deploy. Commit the npm lockfile.

In **Settings → Pages**:

1. Select **GitHub Actions** as the build source.
2. Clear the old custom domain (`aduque.com`).
3. Keep **Enforce HTTPS** enabled.

The repository is a user site, so Astro uses `site:
'https://andresduque.github.io'` without a repository `base` path. There is no
`CNAME`; no domain purchase is needed.

After committing and pushing the migration, check the **Deploy to GitHub Pages**
workflow in the repository's Actions tab.

## Design

The original site's mountain-backed profile panel and personal timeline are the
core of the design. On desktop the profile stays beside the scrolling feed; on
mobile it becomes a compact photo header with always-visible navigation.

- `src/components/ProfilePanel.astro`: portrait, mountain backdrop, social links,
  and primary navigation.
- `src/components/FeedItem.astro`: shared tweet-like card and connected avatar rail.
- `src/components/FeedTabs.astro`: real links between the timeline, projects, and writing.
- `src/components/PostItem.astro`: a blog entry in the timeline.

The homepage combines an introduction, the pinned Confly project, and the archived
posts. Cards offer real project and article links. Self-hosted fonts, optimized
images, keyboard focus indicators, a skip link, and reduced-motion support keep
the refresh accessible. The entire site works without client-side JavaScript.
