import { notFound } from 'next/navigation';
import { loadInsights } from '../../../content/loader';
import { loadNews } from '../../../content/news-loader';
import { nextMetadata } from '../../../site/routing/metadata';
import { getStaticRoutes, normalizeRoutePath } from '../../../site/routing/routes';
import { EnglishLanguageProvider } from '../../../site/providers/english-i18n';
import { RouteArticleJsonLd } from '../../../site/seo/route-article-json-ld';

export const dynamicParams = false;

const routePath = (segments?: string[]) => normalizeRoutePath(segments?.length ? `/${segments.join('/')}` : '/');

export function generateStaticParams() {
  return getStaticRoutes(loadInsights(), loadNews())
    .filter((route) => route.path !== '/')
    .map((route) => ({ path: route.path.replace(/^\//, '').split('/') }));
}

export async function generateMetadata({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return nextMetadata(routePath(path), 'en');
}

export default async function Page({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const resolvedPath = routePath(path);
  const insights = loadInsights();
  const news = loadNews();
  if (!getStaticRoutes(insights, news).some((route) => route.path === resolvedPath)) notFound();

  const { NextSitePage } = await import('../../../site/NextSitePage');
  return (
    <>
      <RouteArticleJsonLd path={resolvedPath} locale="en" insights={insights} news={news} />
      <EnglishLanguageProvider path={resolvedPath}>
        <NextSitePage path={resolvedPath} locale="en" insights={insights} news={news} includeJsonLd={false} />
      </EnglishLanguageProvider>
    </>
  );
}
