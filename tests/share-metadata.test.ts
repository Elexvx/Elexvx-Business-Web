import { describe, expect, it } from 'vitest';
import type { Insight } from '../src/content/types';
import { loadInsights } from '../src/content/loader';
import { loadNews } from '../src/content/news-loader';
import { nextMetadata } from '../src/site/routing/metadata';
import { getStaticRoutes } from '../src/site/routing/routes';
import { metadata as servicesZhMetadata } from '../src/app/services/page';
import { metadata as servicesEnMetadata } from '../src/app/en/services/page';
import { metadata as navigationZhMetadata } from '../src/app/navigation/page';
import { metadata as statusZhMetadata } from '../src/app/status/page';
import { brandedHomepageTitle, brandedPageTitle, metadataForRoute } from '../src/site/routing/metadata-base';
import { insightArticleStructuredData } from '../src/site/seo/insight-article-json-ld';
import { newsArticleStructuredData } from '../src/site/seo/news-article-json-ld';
import { CANONICAL_ORIGIN } from '../src/data/site-origins';
import { activityArticleStructuredData } from '../src/site/seo/activity-article-json-ld';
import { caseStudyArticleStructuredData } from '../src/site/seo/case-study-article-json-ld';
import { buildBreadcrumbStructuredData, buildSoftwareApplicationStructuredData } from '../src/site/seo/structured-data';
import { publishedCaseStudies } from '../src/data/case-studies';
import { publishedResearch } from '../src/data/research-articles';

describe('static share metadata', () => {
  it('publishes Article structured data for research with a localized author fallback', () => {
    const item = { ...publishedResearch[0], author: '' };
    const data = JSON.parse(activityArticleStructuredData(item, 'research', 'en'));
    expect(data['@type']).toBe('Article');
    expect(data.mainEntityOfPage).toBe(`https://www.elexvx.com/en/research/${item.slug}/`);
    expect(data.author.name).toBe('Hongxiang Shangdao-Elexvx');
    expect(data.inLanguage).toBe('en');
    expect(data.dateModified).toBe(item.updatedAt || item.publishedAt);
  });
  it('gives category pages their own canonical, language alternates and localized metadata', () => {
    for (const path of [
      '/research/category/chip-architecture',
      '/activities/category/roadshows',
      '/news/category/updates',
    ]) {
      const route = getStaticRoutes(loadInsights(), loadNews()).find((route) => route.path === path);
      expect(route?.meta.updatedAt).toBeTruthy();
      for (const locale of ['zh-CN', 'en'] as const) {
        const data = nextMetadata(path, locale);
        expect(data.alternates?.canonical).toBe(`https://www.elexvx.com${locale === 'en' ? '/en' : ''}${path}/`);
        expect(data.robots).toMatchObject({ index: true, follow: true });
        if (locale === 'en') expect(JSON.stringify([data.title, data.description])).not.toMatch(/[\u4e00-\u9fff]/);
      }
    }
  });
  it('uses article-specific images and production links', () => {
    const data = nextMetadata('/activities/jinxi-entrepreneurship-roadshow-2026');
    expect(data.openGraph?.url).toBe('https://www.elexvx.com/activities/jinxi-entrepreneurship-roadshow-2026/');
    expect(data.openGraph?.images).toEqual([
      {
        url: 'https://www.elexvx.com/activities/jinxi-2026/jinxi-2026-group-photo.jpg',
        alt: '宏翔商道-Elexvx — 锦兮创见，共话企业成长 — 活动报道',
      },
    ]);
    expect(data.twitter).toMatchObject({ card: 'summary_large_image' });
  });
  it('keeps English share titles localized', () => {
    const data = nextMetadata('/activities/jinxi-entrepreneurship-roadshow-2026', 'en');
    expect(data.openGraph?.url).toBe('https://www.elexvx.com/en/activities/jinxi-entrepreneurship-roadshow-2026/');
    expect(data.openGraph?.title).not.toMatch(/[\u4e00-\u9fff]/);
  });
  it('provides a branded default cover', () => {
    expect(nextMetadata('/').openGraph?.images).toEqual([
      expect.objectContaining({ url: 'https://www.elexvx.com/share/elexvx.png' }),
    ]);
  });
  it('uses the company brand in Chinese search metadata', () => {
    const data = nextMetadata('/');
    expect(data.title).toEqual({ absolute: '宏翔商道-Elexvx — 人工智能与数据智能研发' });
    expect(data.openGraph?.title).toBe('宏翔商道-Elexvx — 人工智能与数据智能研发');
    expect(data.twitter?.title).toBe('宏翔商道-Elexvx — 人工智能与数据智能研发');
    expect(data.description).toContain('宏翔商道-Elexvx');
    expect(data.keywords).toEqual(expect.arrayContaining(['宏翔商道', 'Elexvx']));
  });
  it('keeps English homepage metadata concise and localized', () => {
    const data = nextMetadata('/', 'en');
    expect(data.title).toEqual({ absolute: 'Hongxiang Shangdao-Elexvx — AI & Data Intelligence R&D' });
    expect(data.openGraph?.title).toBe('Hongxiang Shangdao-Elexvx — AI & Data Intelligence R&D');
    expect(data.twitter?.title).toBe('Hongxiang Shangdao-Elexvx — AI & Data Intelligence R&D');
    expect(data.description).toMatch(/Hongxiang Shangdao-Elexvx/);
    expect(data.description).not.toMatch(/[\u4e00-\u9fff]/u);
    expect(data.description?.length).toBeLessThanOrEqual(160);
  });
  it('keeps short route metadata descriptive and unique', () => {
    const activities = nextMetadata('/activities');
    const products = nextMetadata('/products');
    const firstNews = nextMetadata('/news/2025-08-21-01');
    const secondNews = nextMetadata('/news/2026-01-14-01');
    expect(activities.title).toEqual({ absolute: '宏翔商道-Elexvx — 活动 — 项目合作' });
    expect(products.title).toEqual({ absolute: '宏翔商道-Elexvx — 产品 — 产品项目' });
    expect(activities.openGraph?.title).toBe('宏翔商道-Elexvx — 活动 — 项目合作');
    expect(activities.twitter?.title).toBe('宏翔商道-Elexvx — 活动 — 项目合作');
    expect(activities.description?.length).toBeGreaterThanOrEqual(110);
    expect(products.description?.length).toBeGreaterThanOrEqual(110);
    expect(nextMetadata('/').description?.length).toBeGreaterThanOrEqual(110);
    expect(nextMetadata('/').description?.length).toBeLessThanOrEqual(160);
    expect(String(servicesZhMetadata.description).length).toBeGreaterThanOrEqual(110);
    expect(String(servicesEnMetadata.description).length).toBeGreaterThanOrEqual(120);
    expect(String(navigationZhMetadata.description).length).toBeGreaterThanOrEqual(110);
    expect(String(statusZhMetadata.description).length).toBeGreaterThanOrEqual(110);
    expect(firstNews.description).not.toBe(secondNews.description);
  });
  it('uses one localized page-title pattern across all generated routes', () => {
    for (const locale of ['zh-CN', 'en'] as const) {
      const brand = locale === 'en' ? 'Hongxiang Shangdao-Elexvx' : '宏翔商道-Elexvx';
      for (const route of getStaticRoutes(loadInsights(), loadNews())) {
        const data = metadataForRoute(route.meta, route.path, locale);
        const title = data.title;
        const absoluteTitle =
          typeof title === 'string' ? title : title && 'absolute' in title ? title.absolute : undefined;
        expect(absoluteTitle, `${locale} ${route.path}`).toBeDefined();
        if (route.path === '/') {
          expect(absoluteTitle, `${locale} homepage`).toBe(
            brandedHomepageTitle(locale === 'en' ? 'AI & Data Intelligence R&D' : '人工智能与数据智能研发', locale)
          );
        } else {
          expect(absoluteTitle?.startsWith(`${brand} — `), `${locale} ${route.path}`).toBe(true);
          expect(absoluteTitle?.split(`${brand} — `).length, `${locale} ${route.path}`).toBe(2);
        }
        expect(data.openGraph?.title, `${locale} ${route.path} Open Graph title`).toBe(absoluteTitle);
        expect(data.twitter?.title, `${locale} ${route.path} Twitter title`).toBe(absoluteTitle);
        if (route.meta.robots !== 'noindex,nofollow') {
          expect(data.description?.length, `${locale} ${route.path} description min`).toBeGreaterThanOrEqual(
            locale === 'en' ? 120 : 110
          );
          expect(data.description?.length, `${locale} ${route.path} description max`).toBeLessThanOrEqual(
            locale === 'en' ? 180 : 160
          );
          expect(data.description, `${locale} ${route.path} no boilerplate`).not.toMatch(
            /本页属于|页面主题：|This official .* page provides|Page focus:/
          );
        }
      }
    }
  });
  it('uses a brand-first format for homepage and page titles', () => {
    expect(brandedHomepageTitle('人工智能与数据智能研发')).toBe('宏翔商道-Elexvx — 人工智能与数据智能研发');
    expect(brandedPageTitle('服务中心')).toBe('宏翔商道-Elexvx — 服务中心');
    expect(brandedHomepageTitle('AI & Data Intelligence R&D', 'en')).toBe(
      'Hongxiang Shangdao-Elexvx — AI & Data Intelligence R&D'
    );
    expect(brandedPageTitle('Services', 'en')).toBe('Hongxiang Shangdao-Elexvx — Services');
  });
  it('removes legacy embedded brand suffixes before applying the shared format', () => {
    expect(brandedPageTitle('服务｜宏翔商道 / Elexvx')).toBe('宏翔商道-Elexvx — 服务');
    expect(brandedPageTitle('Services | Hongxiang Shangdao-Elexvx', 'en')).toBe('Hongxiang Shangdao-Elexvx — Services');
  });
  it('marks published news as an article for crawlers and sharing clients', () => {
    const data = nextMetadata('/news/2026-06-09-01');
    expect(data.openGraph).toMatchObject({
      type: 'article',
      publishedTime: '2026-06-09',
      siteName: '宏翔商道-Elexvx',
    });
  });
  it('does not index removed demonstration research notes', () => {
    for (const slug of ['question-before-model', 'industrial-safety-data']) {
      for (const locale of ['zh-CN', 'en'] as const) {
        const data = nextMetadata(`/insights/${slug}`, locale);
        expect(data.robots).toMatchObject({ index: false, follow: false });
        expect(data.openGraph).not.toMatchObject({ type: 'article' });
      }
    }
  });
  it('emits localized NewsArticle JSON-LD for Google', () => {
    const item = loadNews().find((news) => news.slug === '2026-06-09-01');
    if (!item) throw new Error('Expected published news fixture');

    const chinese = JSON.parse(newsArticleStructuredData(item));
    const english = JSON.parse(newsArticleStructuredData(item, 'en'));

    expect(chinese).toMatchObject({
      '@type': 'NewsArticle',
      url: 'https://www.elexvx.com/news/2026-06-09-01/',
      inLanguage: 'zh-CN',
      publisher: { '@id': 'https://www.elexvx.com/#organization' },
    });
    expect(english).toMatchObject({
      '@type': 'NewsArticle',
      url: 'https://www.elexvx.com/en/news/2026-06-09-01/',
      inLanguage: 'en',
      publisher: { '@id': 'https://www.elexvx.com/#organization' },
    });
    expect(english.headline).not.toMatch(/[\u4e00-\u9fff]/u);
  });
  it('emits localized Article JSON-LD for published insights', () => {
    const insight: Insight = {
      slug: 'metadata-test',
      title: 'Metadata test',
      excerpt: 'An isolated test fixture.',
      publishedAt: '2026-09-02',
      author: 'Elexvx Research',
      status: 'published',
      evidence: [{ label: 'Test evidence', kind: 'internal', verified: true }],
      keywords: ['测试'],
      keywordsEn: ['metadata test'],
      body: 'Test article body.',
      readingTime: 1,
    };

    const chinese = JSON.parse(insightArticleStructuredData(insight));
    const english = JSON.parse(insightArticleStructuredData(insight, 'en'));

    expect(chinese).toMatchObject({
      '@type': 'Article',
      url: 'https://www.elexvx.com/insights/metadata-test/',
      inLanguage: 'zh-CN',
      publisher: { '@id': 'https://www.elexvx.com/#organization' },
    });
    expect(english).toMatchObject({
      '@type': 'Article',
      url: 'https://www.elexvx.com/en/insights/metadata-test/',
      inLanguage: 'en',
      keywords: ['metadata test'],
    });
  });

  it('emits localized BreadcrumbList and SoftwareApplication JSON-LD', () => {
    const breadcrumb = JSON.parse(
      buildBreadcrumbStructuredData({
        path: '/company/team/taojincheng',
        locale: 'en',
        title: 'Tao Jincheng',
      })
    );
    expect(breadcrumb).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.elexvx.com/en/' },
        { '@type': 'ListItem', position: 2, name: 'Company and business', item: 'https://www.elexvx.com/en/company/' },
        { '@type': 'ListItem', position: 3, name: 'Team', item: 'https://www.elexvx.com/en/company/team/' },
        {
          '@type': 'ListItem',
          position: 4,
          name: 'Tao Jincheng',
          item: 'https://www.elexvx.com/en/company/team/taojincheng/',
        },
      ],
    });
    expect(JSON.stringify(breadcrumb)).not.toMatch(/[\u4e00-\u9fff]/u);

    const software = JSON.parse(
      buildSoftwareApplicationStructuredData({
        path: '/products/humite',
        locale: 'en',
        name: 'Humite',
        description: 'Self-hosted digital library',
      })
    );
    expect(software).toMatchObject({
      '@type': 'SoftwareApplication',
      name: 'Humite',
      url: 'https://www.elexvx.com/en/products/humite/',
      inLanguage: 'en',
    });
  });

  it('emits localized Article and BreadcrumbList JSON-LD for published case studies', () => {
    const item = publishedCaseStudies[0];
    expect(item).toBeDefined();

    const enMeta = nextMetadata(`/cases/${item.slug}`, 'en');
    expect(enMeta.title).toEqual({ absolute: `Hongxiang Shangdao-Elexvx — ${item.titleEn}` });

    const zhJsonLd = JSON.parse(caseStudyArticleStructuredData(item, 'zh-CN'));
    const enJsonLd = JSON.parse(caseStudyArticleStructuredData(item, 'en'));
    expect(zhJsonLd).toMatchObject({
      '@type': 'Article',
      headline: item.title,
      url: `${CANONICAL_ORIGIN}/cases/${item.slug}/`,
      articleSection: item.category,
      inLanguage: 'zh-CN',
    });
    expect(enJsonLd).toMatchObject({
      '@type': 'Article',
      headline: item.titleEn,
      url: `${CANONICAL_ORIGIN}/en/cases/${item.slug}/`,
      articleSection: item.categoryEn,
      keywords: item.keywordsEn,
      inLanguage: 'en',
    });
    expect(JSON.stringify(enJsonLd)).not.toMatch(/[\u4e00-\u9fff]/u);

    const caseBreadcrumb = JSON.parse(
      buildBreadcrumbStructuredData({
        path: `/cases/${item.slug}`,
        locale: 'en',
        title: item.titleEn,
      })
    );
    expect(caseBreadcrumb.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_ORIGIN}/en/` },
      { '@type': 'ListItem', position: 2, name: 'Cases', item: `${CANONICAL_ORIGIN}/en/cases/` },
      {
        '@type': 'ListItem',
        position: 3,
        name: item.titleEn,
        item: `${CANONICAL_ORIGIN}/en/cases/${item.slug}/`,
      },
    ]);
  });
});
