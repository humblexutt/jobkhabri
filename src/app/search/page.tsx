import type { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import JobCard from '@/components/JobCard';
import AdSlot from '@/components/AdSlot';

export const metadata: Metadata = {
  title: 'Search Jobs in Pakistan',
  description: 'Search government and private jobs in Pakistan by title, department, city or organization.',
  robots: { index: false, follow: true }, // search result pages are noindex
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string; city?: string; province?: string; category?: string; page?: string };
}) {
  const q = searchParams.q?.trim() || '';
  const page = Math.max(1, Number(searchParams.page || 1));
  const limit = 20;

  const where = {
    status: 'PUBLISHED' as const,
    ...(searchParams.city ? { citySlug: searchParams.city } : {}),
    ...(searchParams.province ? { provinceSlug: searchParams.province } : {}),
    ...(searchParams.category ? { category: searchParams.category as never } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: 'insensitive' as const } },
            { organization: { contains: q, mode: 'insensitive' as const } },
            { city: { contains: q, mode: 'insensitive' as const } },
            { department: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        slug: true, title: true, organization: true, city: true, province: true,
        category: true, bpsScale: true, vacancies: true, qualification: true,
        newspaper: true, deadline: true, tags: true,
      },
    }),
    prisma.job.count({ where }),
  ]);

  const pages = Math.ceil(total / limit);

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>{q ? `Search results for “${q}”` : 'Search Jobs'}</h1>
          <p>{total.toLocaleString()} matching {total === 1 ? 'job' : 'jobs'} found.</p>
          <form className="searchbar" action="/search" method="get" style={{ marginTop: 20 }}>
            <input type="search" name="q" defaultValue={q} placeholder="Job title, department or city" aria-label="Search jobs" />
            <button type="submit">Search</button>
          </form>
        </div>
      </section>

      <div className="wrap">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HEADER || ''} className="ad-header" label="Header banner · 970×90" />
      </div>

      <main className="wrap">
        <div className="layout">
          <div>
            <section className="sec" style={{ paddingTop: 6 }}>
              {jobs.length === 0 ? (
                <div className="panel" style={{ textAlign: 'center', padding: 40 }}>
                  <p style={{ color: '#a0a0a0' }}>No jobs matched your search. Try a broader term, or browse by city or organization.</p>
                  <Link className="btn ghost" href="/" style={{ marginTop: 14 }}>Browse all jobs</Link>
                </div>
              ) : (
                <div className="joblist">
                  {jobs.map((j) => <JobCard key={j.slug} job={j} />)}
                </div>
              )}

              {pages > 1 && (
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 24 }}>
                  {Array.from({ length: Math.min(pages, 10) }, (_, i) => i + 1).map((p) => (
                    <Link
                      key={p}
                      href={`/search?q=${encodeURIComponent(q)}&page=${p}`}
                      className={`btn ${p === page ? '' : 'ghost'}`}
                      style={{ padding: '8px 14px', fontSize: 13 }}
                    >
                      {p}
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
          <aside className="side">
            <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || ''} className="ad-side" label="Sidebar · 300×250" />
          </aside>
        </div>
      </main>
    </>
  );
}
