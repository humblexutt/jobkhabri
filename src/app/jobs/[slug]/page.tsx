import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import AdSlot from '@/components/AdSlot';
import JobCard from '@/components/JobCard';
import { jobPostingSchema, breadcrumbSchema } from '@/lib/schema';
import { SITE_URL, fmtDate, buildSeoTitle, buildMetaDescription } from '@/lib/seo';

export const revalidate = 600;

type Params = { params: { slug: string } };

async function getJob(slug: string) {
  return prisma.job.findUnique({
    where: { slug },
    include: { positions: { orderBy: { sortOrder: 'asc' } } },
  });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const job = await getJob(params.slug);
  if (!job) return { title: 'Job not found' };

  const title = job.seoTitle || buildSeoTitle({ title: job.title, organization: job.organization, vacancies: job.vacancies });
  const description =
    job.seoDescription ||
    buildMetaDescription({
      title: job.title, organization: job.organization, city: job.city,
      vacancies: job.vacancies, bpsScale: job.bpsScale, deadline: job.deadline,
    });

  return {
    title,
    description,
    alternates: { canonical: `/jobs/${job.slug}` },
    openGraph: {
      type: 'article',
      title,
      description,
      url: `${SITE_URL}/jobs/${job.slug}`,
      publishedTime: job.publishedAt.toISOString(),
      modifiedTime: job.updatedAt.toISOString(),
    },
    twitter: { card: 'summary_large_image', title, description },
    robots: job.status === 'PUBLISHED' ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function JobPage({ params }: Params) {
  const job = await getJob(params.slug);
  if (!job) notFound();

  const related = await prisma.job.findMany({
    where: {
      status: 'PUBLISHED',
      slug: { not: job.slug },
      OR: [{ citySlug: job.citySlug }, { organizationSlug: job.organizationSlug }],
    },
    orderBy: { publishedAt: 'desc' },
    take: 3,
    select: {
      slug: true, title: true, organization: true, city: true, province: true,
      category: true, bpsScale: true, vacancies: true, qualification: true,
      newspaper: true, deadline: true, tags: true,
    },
  });

  const schema = jobPostingSchema({
    ...job,
    category: job.category,
    positions: job.positions,
  });

  const crumbs = breadcrumbSchema([
    { name: 'Home', url: SITE_URL },
    { name: `${job.organization} Jobs`, url: `${SITE_URL}/organization/${job.organizationSlug}` },
    { name: job.title, url: `${SITE_URL}/jobs/${job.slug}` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />

      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span>/</span>
          <Link href={`/organization/${job.organizationSlug}`}>{job.organization} Jobs</Link><span>/</span>
          <span style={{ color: '#a0a0a0' }}>{job.title}</span>
        </nav>
      </div>

      <main className="wrap">
        <div className="layout">
          <div>
            <div className="detail-head">
              <div className="badges">
                <span className="badge new">New</span>
                <span className={`badge ${job.category === 'PRIVATE' ? 'private' : job.category === 'CONTRACT' ? 'contract' : 'gov'}`}>
                  {job.category.charAt(0) + job.category.slice(1).toLowerCase()}
                </span>
                {job.bpsScale && <span className="badge contract">{job.bpsScale}</span>}
              </div>
              <h1>{job.title}{job.bpsScale ? ` (${job.bpsScale})` : ''}{job.vacancies ? ` — ${job.vacancies} Posts` : ''}</h1>
              <div className="orgline">
                <b>{job.organization}</b>
                {job.department ? ` · ${job.department}` : ''} · {job.city}, {job.province}
              </div>

              <dl className="kv">
                <div><dt>Job Title</dt><dd>{job.title}</dd></div>
                <div><dt>BPS Scale</dt><dd className="green">{job.bpsScale || '[Check Official Ad]'}</dd></div>
                <div><dt>Vacancies</dt><dd>{job.vacancies ?? '[Check Official Ad]'}</dd></div>
                <div><dt>Location</dt><dd>{job.city}</dd></div>
                <div><dt>Province</dt><dd>{job.province}</dd></div>
                <div><dt>Qualification</dt><dd>{job.qualification || '[Check Official Ad]'}</dd></div>
                <div><dt>Age Limit</dt><dd>{job.ageMin && job.ageMax ? `${job.ageMin} – ${job.ageMax} years` : '[Check Official Ad]'}</dd></div>
                <div><dt>Newspaper</dt><dd>{job.newspaper || '[Check Official Ad]'}</dd></div>
                <div><dt>Posted</dt><dd>{fmtDate(job.publishedAt)}</dd></div>
                <div><dt>Last Date</dt><dd style={{ color: '#ef4444' }}>{fmtDate(job.deadline)}</dd></div>
              </dl>
            </div>

            <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE || ''} className="ad-inline" label="In-article ad · responsive" />

            <div className="prose" dangerouslySetInnerHTML={{ __html: job.descriptionHtml }} />

            {job.positions.length > 0 && (
              <>
                <h2 style={{ fontSize: 18, margin: '26px 0 10px' }}>Vacant Positions</h2>
                <table className="positions">
                  <thead>
                    <tr><th>Post</th><th>BPS</th><th>Posts</th><th>Quota</th><th>Qualification</th></tr>
                  </thead>
                  <tbody>
                    {job.positions.map((p) => (
                      <tr key={p.id}>
                        <td>{p.title}</td>
                        <td className="bps">{p.bps || '—'}</td>
                        <td>{p.posts ?? '—'}</td>
                        <td>{p.quota || '—'}</td>
                        <td>{p.qualification || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {job.howToApplyHtml && (
              <div className="prose" dangerouslySetInnerHTML={{ __html: job.howToApplyHtml }} />
            )}

            <div className="applybox">
              <div className="t">
                <b>Ready to apply?</b>
                <span>Applications close {fmtDate(job.deadline)}</span>
              </div>
              {job.applyUrl ? (
                <a className="btn" href={job.applyUrl} target="_blank" rel="noopener nofollow">
                  Apply on Official Portal &rarr;
                </a>
              ) : (
                <span className="btn ghost">[Check Official Ad]</span>
              )}
            </div>

            <div className="callout">
              <b>Disclaimer:</b> JobKhabri.pk is an independent job information website. We are not
              affiliated with {job.organization} or any government department. Always verify every
              detail on the official advertisement before applying.
            </div>

            <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE || ''} className="ad-inline" label="In-article ad · responsive" />

            {related.length > 0 && (
              <section className="sec">
                <div className="sec-head"><h2><span className="num">&rarr;</span> Related Jobs</h2><div className="meta">Similar openings</div></div>
                <div className="joblist">
                  {related.map((r) => <JobCard key={r.slug} job={r} />)}
                </div>
              </section>
            )}
          </div>

          <aside className="side">
            <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || ''} className="ad-side" label="Sidebar · 300×250" />
            <div className="panel">
              <h4>Job Snapshot</h4>
              <ul>
                <li><Link href={`/organization/${job.organizationSlug}`}>Organization <b>{job.organization}</b></Link></li>
                <li><Link href={`/city/${job.citySlug}`}>City <b>{job.city}</b></Link></li>
                <li><Link href={`/province/${job.provinceSlug}`}>Province <b>{job.province}</b></Link></li>
                {job.newspaperSlug && <li><Link href={`/newspaper/${job.newspaperSlug}`}>Newspaper <b>{job.newspaper}</b></Link></li>}
                <li><span>Last date <b style={{ color: '#ef4444' }}>{fmtDate(job.deadline)}</b></span></li>
              </ul>
            </div>
            <div className="panel nl">
              <h4>Daily Job Alerts</h4>
              <p>Get every new {job.organization} job in your inbox.</p>
              <form action="/api/subscribe" method="post">
                <input type="email" name="email" placeholder="you@example.com" aria-label="Email address" required />
                <button type="submit">Subscribe Free</button>
              </form>
              <small>No spam. Unsubscribe anytime.</small>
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
