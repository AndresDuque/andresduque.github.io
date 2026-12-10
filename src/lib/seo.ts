import { defaultSocialImage, site } from '../data/site.ts';

export interface Breadcrumb {
  name: string;
  href: string;
}

export interface SocialImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ArticleMetadata {
  headline: string;
  published: Date;
  modified?: Date;
  tags: string[];
}

export interface SeoProps {
  title?: string;
  description?: string;
  lang?: 'en' | 'fr';
  article?: ArticleMetadata;
  noindex?: boolean;
  image?: SocialImage;
  breadcrumbs?: Breadcrumb[];
  pageType?: 'WebPage' | 'ProfilePage' | 'CollectionPage';
  mainEntity?: Record<string, unknown>;
}

export function getSeo(props: SeoProps, pathname: string) {
  const {
    title,
    description = site.description,
    lang = 'en',
    article,
    image = defaultSocialImage,
    breadcrumbs = [],
    pageType = 'WebPage',
    mainEntity,
  } = props;
  const path = /^\/404\/?$/.test(pathname) ? '/404.html' : pathname.replace(/\/index\.html$/, '/');
  const canonical = new URL(path, site.url);
  canonical.search = '';
  canonical.hash = '';
  // This site uses directory routes, except for its exact-file legacy URLs and 404.
  if (!canonical.pathname.endsWith('/') && !canonical.pathname.endsWith('.html')) {
    canonical.pathname += '/';
  }
  const url = canonical.href;
  const pageTitle = title ? `${title} — ${site.name}` : `${site.name} — Software Engineering & Developer Tools`;
  const imageUrl = new URL(image.src, site.url).href;
  const personId = `${site.url}/#person`;
  const websiteId = `${site.url}/#website`;
  const person = {
    '@type': 'Person',
    '@id': personId,
    name: site.name,
    url: `${site.url}/about/`,
    image: `${site.url}/images/pic2.jpeg`,
    jobTitle: 'Software Engineer',
    sameAs: [site.github, site.linkedin],
  };
  const graph: Record<string, unknown>[] = [
    person,
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: `${site.url}/`,
      name: site.name,
      description: site.description,
      inLanguage: ['en', 'fr'],
      publisher: { '@id': personId },
    },
    {
      '@type': pageType,
      '@id': `${url}#webpage`,
      url,
      name: pageTitle,
      description,
      inLanguage: lang,
      isPartOf: { '@id': websiteId },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: imageUrl,
        width: image.width,
        height: image.height,
      },
      ...(pageType === 'ProfilePage' ? { mainEntity: { '@id': personId } } : {}),
      ...(mainEntity ? { mainEntity } : {}),
      ...(article ? { mainEntity: { '@id': `${url}#article` } } : {}),
      ...(breadcrumbs.length > 1 ? { breadcrumb: { '@id': `${url}#breadcrumbs` } } : {}),
    },
  ];
  if (breadcrumbs.length > 1) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumbs`,
      itemListElement: breadcrumbs.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: new URL(item.href, site.url).href,
      })),
    });
  }
  if (article) {
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      url,
      headline: article.headline,
      description,
      inLanguage: lang,
      datePublished: article.published.toISOString(),
      ...(article.modified ? { dateModified: article.modified.toISOString() } : {}),
      author: { ...person },
      publisher: { '@id': personId },
      mainEntityOfPage: { '@id': `${url}#webpage` },
      image: [imageUrl],
      keywords: article.tags,
      isAccessibleForFree: true,
    });
  }
  return { pageTitle, description, canonical: url, image, imageUrl, graph };
}

// JSON-LD is an HTML script element: escape "<" so authored text cannot close it.
export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
