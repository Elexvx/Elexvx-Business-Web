import type { CaseStudy } from '../../data/case-studies';
import type { Locale } from '../providers/i18n';
import { buildArticleStructuredData, JsonLdScript, localizeStructuredText } from './structured-data';

export const caseStudyArticleStructuredData = (item: CaseStudy, locale: Locale = 'zh-CN') =>
  buildArticleStructuredData({
    type: 'Article',
    path: `/cases/${item.slug}/`,
    locale,
    title: locale === 'en' ? item.titleEn : item.title,
    description: locale === 'en' ? item.excerptEn : item.excerpt,
    publishedAt: item.publishedAt,
    modifiedAt: item.publishedAt,
    cover: item.cover,
    section: locale === 'en' ? item.categoryEn : item.category,
    keywords: locale === 'en' ? item.keywordsEn : item.keywords,
    authorName: localizeStructuredText(item.author, locale),
  });

export const CaseStudyArticleJsonLd = ({ item, locale = 'zh-CN' }: { item: CaseStudy; locale?: Locale }) => (
  <JsonLdScript data={caseStudyArticleStructuredData(item, locale)} />
);
