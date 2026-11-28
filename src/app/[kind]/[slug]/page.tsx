import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import JobCard from '@/components/JobCard';
import AdSlot from '@/components/AdSlot';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 600;

/**
 * One dynamic route serves all five taxonomy archives:
 *   /city/lahore  /province/punjab  /newspaper/jang
 *   /organization/fpsc  /profession/teaching
 *
 * Each gets its own H1, intro copy, canonical and breadcrumb — the pattern
 * Google rewards for programmatic SEO.
 */

type Kind = 'city' | 'province' | 'newspaper' | 'organization' | 'profession';

const CONFIG: Record<Kind, { field: 'citySlug' | 'provinceSlug' | 'newspaperSlug' | 'organizationSlug' | 'professionSlug'; label: string; noun: string }> = {
  city: { field: 'citySlug', label: 'City', noun: 'Jobs in' },
  province: { field: 'provinceSlug', label: 'Province', noun: 'Jobs in' },
  newspaper: { field: 'newspaperSlug', label: 'Newspaper', noun: 'Jobs from' },
  organization: { field: 'organizationSlug', label: 'Organization', noun: 'Jobs at' },
  profession: { field: 'professionSlug', label: 'Profession', noun: 'Jobs in' },
};

function titleCase(s: string) {
  return s.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

type Params = { params: { kind: Kind; slug: string } };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const cfg = CONFIG[params.kind];
  if (!cfg) return { title: 'Not found' };
  const name = titleCase(params.slug);
  const year = new Date().getFullYear();
  const title = `${name} ${cfg.label} Jobs ${year} — Latest Vacancies`;
  const description = `Browse the latest ${name} ${cfg.label.toLowerCase()} jobs in Pakistan for ${year}. Government and private vacancies with eligibility, BPS scale and last date.`;
  return {
    title,
    description,
    alternates: { canonical: `/${params.kind}/${params.slug}` },
    openGraph: { title, description, url: `${SITE_URL}/${params.kind}/${params.slug}` },
  };
}

export default async function TaxonomyPage({ params }: Params) {
  const cfg = CONFIG[params.kind];
  if (!cfg) notFound();

  const name = titleCase(params.slug);
  const where = { status: 'PUBLISHED' as const, [cfg.field]: params.slug };

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      take: 30,
      select: {
        slug: true, title: true, organization: true, city: true, province: true,
        category: true, bpsScale: true, vacancies: true, qualification: true,
        newspaper: true, deadline: true, tags: true,
      },
    }),
    prisma.job.count({ where }),
  ]);

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <nav className="crumbs" style={{ padding: '0 0 14px' }} aria-label="Breadcrumb">
            <Link href="/">Home</Link><span>/</span>
            <span style={{ color: '#a0a0a0' }}>{cfg.label}: {name}</span>
          </nav>
          <h1>{cfg.noun} {name} — {total} Active {total === 1 ? 'Job' : 'Jobs'}</h1>
          <p>
            Every current {name} {cfg.label.toLowerCase()} vacancy published on JobKhabri.pk, updated
            daily from newspapers and official recruitment portals. Each listing shows the BPS scale,
            qualification, number of posts and closing date.
          </p>
          <div className="upd">Updated {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
        </div>
      </section>

      <div className="wrap">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HEADER || ''} className="ad-header" label="Header banner · 970×90" />
      </div>

      <main className="wrap">
        <div className="layout">
          <div>
            <section className="sec" style={{ paddingTop: 6 }}>
              <div className="sec-head">
                <h2><span className="num">01</span> Latest {name} Jobs</h2>
                <div className="meta">Sorted by date posted</div>
              </div>
              {jobs.length === 0 ? (
                <div className="panel" style={{ textAlign: 'center', padding: 40 }}>
                  <p style={{ color: '#a0a0a0' }}>No active listings for {name} right now. Check back tomorrow — we publish new jobs every morning.</p>
                  <Link className="btn ghost" href="/" style={{ marginTop: 14 }}>Browse all jobs</Link>
                </div>
              ) : (
                <div className="joblist">
                  {jobs.map((j) => <JobCard key={j.slug} job={j} />)}
                </div>
              )}
              <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE || ''} className="ad-inline" label="In-article ad · responsive" />
            </section>
          </div>

          <aside className="side">
            <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || ''} className="ad-side" label="Sidebar · 300×250" />
            <div className="panel">
              <h4>Browse Other {cfg.label}s</h4>
              <ul>
                <li><Link href="/city/lahore">Lahore <b>&rarr;</b></Link></li>
                <li><Link href="/city/karachi">Karachi <b>&rarr;</b></Link></li>
                <li><Link href="/city/islamabad">Islamabad <b>&rarr;</b></Link></li>
                <li><Link href="/province/punjab">Punjab <b>&rarr;</b></Link></li>
                <li><Link href="/organization/fpsc">FPSC <b>&rarr;</b></Link></li>
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <div className="wrap">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER || ''} className="ad-footer" label="Footer banner · 728×90" />
      </div>
    </>
  );
}
