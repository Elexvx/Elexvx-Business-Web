import { notFound } from 'next/navigation';
import { publishedCaseStudies } from '../../../data/case-studies';
import { NextSitePage } from '../../../site/NextSitePage';
import { nextMetadata } from '../../../site/routing/metadata';

export const dynamicParams = false;

export const generateStaticParams = () => {
  const params = publishedCaseStudies.map(({ slug }) => ({ slug }));
  // Static export requires a parameter even when no cases are published.
  // The fallback reaches notFound() below and does not publish a case study.
  return params.length > 0 ? params : [{ slug: '__empty__' }];
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return nextMetadata(`/cases/${slug}`);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!publishedCaseStudies.some((item) => item.slug === slug)) notFound();
  return <NextSitePage path={`/cases/${slug}`} />;
}
