'use client';

import dynamic from 'next/dynamic';

export const ActivitiesPage = dynamic(() => import('../pages/activities').then((module) => module.ActivitiesPage));
export const ActivityPage = dynamic(() => import('../pages/activities').then((module) => module.ActivityPage));
export const CareersPage = dynamic(() => import('../pages/careers').then((module) => module.CareersPage));
export const JobPage = dynamic(() => import('../pages/careers').then((module) => module.JobPage));
export const CaseStudyPage = dynamic(() => import('../pages/case-studies').then((module) => module.CaseStudyPage));
export const CasesPage = dynamic(() => import('../pages/case-studies').then((module) => module.CasesPage));
export const BrandPage = dynamic(() => import('../pages/company').then((module) => module.BrandPage));
export const BusinessLinePage = dynamic(() => import('../pages/company').then((module) => module.BusinessLinePage));
export const BusinessPage = dynamic(() => import('../pages/company').then((module) => module.BusinessPage));
export const CompanyPage = dynamic(() => import('../pages/company').then((module) => module.CompanyPage));
export const ContactPage = dynamic(() => import('../pages/company').then((module) => module.ContactPage));
export const DesignPage = dynamic(() => import('../pages/design').then((module) => module.DesignPage));
export const HomePage = dynamic(() => import('../pages/home').then((module) => module.HomePage));
export const ProductCatalogPage = dynamic(() =>
  import('../pages/product-catalog').then((module) => module.ProductCatalogPage)
);
export const ProductDetailPage = dynamic(() =>
  import('../pages/product-catalog').then((module) => module.ProductDetailPage)
);
export const CapabilitiesPage = dynamic(() => import('../pages/projects').then((module) => module.CapabilitiesPage));
export const ProjectPage = dynamic(() => import('../pages/projects').then((module) => module.ProjectPage));
export const ProjectsPage = dynamic(() => import('../pages/projects').then((module) => module.ProjectsPage));
export const ScenarioPage = dynamic(() => import('../pages/projects').then((module) => module.ScenarioPage));
export const ScenariosPage = dynamic(() => import('../pages/projects').then((module) => module.ScenariosPage));
export const ArchivePage = dynamic(() => import('../pages/publications').then((module) => module.ArchivePage));
export const InsightPage = dynamic(() => import('../pages/publications').then((module) => module.InsightPage));
export const NewsItemPage = dynamic(() => import('../pages/publications').then((module) => module.NewsItemPage));
export const NewsPage = dynamic(() => import('../pages/publications').then((module) => module.NewsPage));
export const QualificationsPage = dynamic(() =>
  import('../pages/qualifications').then((module) => module.QualificationsPage)
);
export const ResearchDirectionPage = dynamic(() =>
  import('../pages/research').then((module) => module.ResearchDirectionPage)
);
export const ResearchPage = dynamic(() => import('../pages/research').then((module) => module.ResearchPage));
export const NotFoundPage = dynamic(() => import('../pages/shared').then((module) => module.NotFoundPage));
export const SitemapPage = dynamic(() => import('../pages/sitemap').then((module) => module.SitemapPage));
export const TeamMemberPage = dynamic(() => import('../pages/team').then((module) => module.TeamMemberPage));
export const TeamPage = dynamic(() => import('../pages/team').then((module) => module.TeamPage));
