import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 3600; // rebuild the sitemap hourly

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const jobs = await prisma.job.findMany({
    where: { status: 'PUBLISHED' },
    select: { slug: true, updatedAt: true },
    orderBy: { publishedAt: 'desc' },
    take: 5000,
  });

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: 'hourly', priority: 1 },
    { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/contact`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/privacy-policy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/disclaimer`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/terms-and-conditions`, changeFrequency: 'yearly', priority: 0.3 },
    // Editorial guides — these are what get an AdSense application approved.
    { url: `${SITE_URL}/guides/cv-writing`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/guides/interview-tips`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/guides/test-preparation`, changeFrequency: 'monthly', priority: 0.6 },
  ];

  const jobPages: MetadataRoute.Sitemap = jobs.map((j) => ({
    url: `${SITE_URL}/jobs/${j.slug}`,
    lastModified: j.updatedAt,
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  return [...staticPages, ...jobPages];
}
