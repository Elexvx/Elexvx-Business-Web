import { loadInsights } from '../content/loader';
import { loadNews } from '../content/news-loader';
import { toInsightSummary, toNewsSummary } from '../content/summaries';
import type { Insight, NewsItem } from '../content/types';
import { App } from './App';
import { ContentProvider } from './providers/content-context';
import type { Locale } from './providers/i18n-context';
import { RouteArticleJsonLd } from './seo/route-article-json-ld';

const needsInsightsContext = (path: string) =>
  path === '/research' || path.startsWith('/research/') || path.startsWith('/insights/');

const needsNewsContext = (path: string) => path === '/' || path === '/news' || path.startsWith('/news/');

export const NextSitePage = ({
  path,
  locale = 'zh-CN',
  insights,
  news,
  includeJsonLd = true,
}: {
  path: string;
  locale?: Locale;
  insights?: Insight[];
  news?: NewsItem[];
  includeJsonLd?: boolean;
}) => {
  const resolvedInsights = insights ?? loadInsights();
  const resolvedNews = news ?? loadNews();
  const passInsights = needsInsightsContext(path);
  const passNews = needsNewsContext(path);
  const app = <App path={path} insights={resolvedInsights} news={resolvedNews} locale={locale} />;

  return (
    <>
      {includeJsonLd && (
        <RouteArticleJsonLd path={path} locale={locale} insights={resolvedInsights} news={resolvedNews} />
      )}
      {passInsights || passNews ? (
        <ContentProvider
          insights={passInsights ? resolvedInsights.map(toInsightSummary) : undefined}
          news={passNews ? resolvedNews.map(toNewsSummary) : undefined}
        >
          {app}
        </ContentProvider>
      ) : (
        app
      )}
    </>
  );
};
