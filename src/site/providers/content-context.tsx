'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { isDisabledPath } from '../../data/disabled-sections';
import { createLinkAvailability } from '../../data/navigation-availability';
import { navigationGroups, withNewsCategories, type NavigationGroup } from '../../data/research-navigation';
import { toInsightSummary, toNewsSummary } from '../../content/summaries';
import type { Insight, InsightSummary, NewsItem, NewsSummary } from '../../content/types';

const ContentContext = createContext<InsightSummary[]>([]);
const RoutePathsContext = createContext<string[]>([]);

const NewsContext = createContext<NewsSummary[]>([]);
const NewsCategoriesContext = createContext<ReadonlyArray<string> | undefined>(undefined);

const asInsightSummary = (item: Insight | InsightSummary): InsightSummary =>
  'body' in item ? toInsightSummary(item) : item;

const asNewsSummary = (item: NewsItem | NewsSummary): NewsSummary => ('body' in item ? toNewsSummary(item) : item);

export const ContentProvider = ({
  insights,
  news,
  newsCategories,
  children,
  routePaths,
}: {
  insights?: ReadonlyArray<Insight | InsightSummary>;
  news?: ReadonlyArray<NewsItem | NewsSummary>;
  newsCategories?: ReadonlyArray<string>;
  children: ReactNode;
  routePaths?: string[];
}) => {
  const parentInsights = useContext(ContentContext);
  const parentNews = useContext(NewsContext);
  const parentRoutePaths = useContext(RoutePathsContext);
  const parentNewsCategories = useContext(NewsCategoriesContext);

  const availableInsights = useMemo(
    () =>
      insights
        ? insights.filter((item) => !isDisabledPath(`/insights/${item.slug}`)).map(asInsightSummary)
        : parentInsights,
    [insights, parentInsights]
  );
  const availableNews = useMemo(
    () => (news ? news.filter((item) => !isDisabledPath(`/news/${item.slug}`)).map(asNewsSummary) : parentNews),
    [news, parentNews]
  );
  const resolvedRoutePaths = routePaths ?? parentRoutePaths;
  const resolvedNewsCategories = useMemo(
    () =>
      newsCategories ??
      (news
        ? [...new Set(availableNews.filter((item) => item.status === 'published').map((item) => item.category))]
        : parentNewsCategories),
    [newsCategories, news, availableNews, parentNewsCategories]
  );

  return (
    <ContentContext.Provider value={availableInsights}>
      <NewsContext.Provider value={availableNews}>
        <NewsCategoriesContext.Provider value={resolvedNewsCategories}>
          <RoutePathsContext.Provider value={resolvedRoutePaths}>{children}</RoutePathsContext.Provider>
        </NewsCategoriesContext.Provider>
      </NewsContext.Provider>
    </ContentContext.Provider>
  );
};

export const useInsights = () => useContext(ContentContext);
export const usePublishedInsights = () => {
  const insights = useInsights();
  return useMemo(() => insights.filter((insight) => insight.status === 'published'), [insights]);
};
export const useNews = () => useContext(NewsContext);
export const usePublishedNews = () => {
  const news = useNews();
  return useMemo(() => news.filter((item) => item.status === 'published'), [news]);
};

export const useAvailableLink = () => {
  const routePaths = useContext(RoutePathsContext);
  return useMemo(() => createLinkAvailability(routePaths), [routePaths]);
};

export const useVisibleNavigationGroups = (): NavigationGroup[] => {
  const isAvailableLink = useAvailableLink();
  const publishedNews = usePublishedNews();
  const explicitNewsCategories = useContext(NewsCategoriesContext);

  return useMemo(() => {
    const newsCategories = [...(explicitNewsCategories ?? publishedNews.map((item) => item.category))];
    return withNewsCategories(navigationGroups, newsCategories)
      .map((group) => ({
        ...group,
        columns: group.columns
          .map((column) => ({
            ...column,
            links: column.links.filter((link) => isAvailableLink(link.href)),
          }))
          .filter((column) => column.links.length > 0),
      }))
      .filter((group) => isAvailableLink(group.href) && group.columns.length > 0);
  }, [explicitNewsCategories, isAvailableLink, publishedNews]);
};
