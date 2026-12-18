import type { Insight, NewsItem } from '../content/types';
import { LocaleProvider, type Locale } from './providers/i18n-context';
import { resolveRoute } from './routing/routes';

export const App = ({
  path,
  insights,
  news,
  locale = 'zh-CN',
}: {
  path: string;
  insights: Insight[];
  news: NewsItem[];
  locale?: Locale;
}) => {
  const page = resolveRoute(path, insights, news).render();

  return (
    <LocaleProvider locale={locale} path={path}>
      {page}
    </LocaleProvider>
  );
};
