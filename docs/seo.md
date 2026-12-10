# Search discovery

## After merging

The site now includes Google's HTML-file verification at
`https://andresduque.github.io/googledc3577a37f58bd8f.html`.
For the property that supplied this file, select **HTML file** verification
and click **Verify** once deployment finishes. Keep the file published after
verification. No Actions variable is needed for this method; proceed to sitemap
submission (step 4 below).

For a different property using HTML-tag verification:

1. In [Google Search Console](https://search.google.com/search-console), add a **URL-prefix** property for `https://andresduque.github.io/`.
2. Choose HTML tag verification. Copy only the `content` value into a GitHub repository Actions variable named `PUBLIC_GOOGLE_SITE_VERIFICATION` (Settings → Secrets and variables → Actions → Variables).
3. Run the Deploy to GitHub Pages workflow on `main`. Confirm the verification meta tag is in the live page source, then click Verify in Search Console. Keep the variable after verification.
4. Submit `https://andresduque.github.io/sitemap-index.xml` under Sitemaps.
5. Inspect the homepage and `/blog/resolve-git-merge-conflicts-neovim-confly/`, test their live URLs, and request indexing.
6. Check indexing and search queries after Google has crawled the site. Track impressions, relevant queries, clicks, and click-through rate over time; rankings and indexing are not guaranteed.

Verification requires the site owner's Google account. The token is public HTML metadata, not a secret. For local checks, copy `.env.example` to `.env` and supply a token.

## Implementation

- Shared canonical, robots, Open Graph, and Twitter metadata are rendered in HTML.
- JSON-LD links Person, WebSite, WebPage, breadcrumbs, and BlogPosting identities. The About page is a ProfilePage.
- Posts expose their real publication date, optional substantive update date, author, and language. Do not refresh dates for deployment or cosmetic changes.
- Taxonomy pages remain browsable but are noindex and omitted from the sitemap. The 404 is noindex. Legacy HTML redirects retain their destinations.
- Social previews use a committed 1200 × 630 PNG; the source SVG is in `docs/social-card.svg`.
- Run `npm run check`, `npm run build`, then `npm run check:seo` sequentially.
- Use Google's Rich Results Test and URL Inspection after deployment to validate what Google can fetch. Structured data does not guarantee a special search appearance.

## Editorial direction

Write for concrete engineering questions, with working examples and explicit tradeoffs. Keep the personal timeline and archived stories.

Suggested follow-ups, requiring the author's technical examples before publication:

1. **Git index stages and rebase conflicts:** explain stage 2/3 with a reproducible demo; link to the Confly guide.
2. **Buffer-local Neovim interfaces:** explore editable result state, undo, and key mappings using actual Confly implementation details.
3. **Maintainable modern C++ boundaries:** use a self-contained example to discuss ownership and testing; avoid unpublished employer details.
4. **Evaluating RAG automation:** show a concrete evaluation dataset, failure cases, and measured results when available.

Each article should answer one reader question, link to relevant project/source material, and include original evidence rather than keyword repetition. Feature Confly as the sole project. Review Search Console queries to identify unclear explanations and useful follow-ups.
