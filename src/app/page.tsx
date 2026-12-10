import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import JobCard from '@/components/JobCard';
import AdSlot from '@/components/AdSlot';
import { websiteSchema } from '@/lib/schema';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Latest Government & Private Jobs in Pakistan 2026',
  description:
    'Find the latest government and private jobs in Pakistan. Daily FPSC, PPSC, NTS, Pak Army and newspaper jobs by city, province and qualification.',
  alternates: { canonical: '/' },
};

const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Peshawar', 'Multan', 'Quetta'];
const PROVINCES = ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Islamabad', 'AJK & Gilgit-Baltistan'];
const NEWSPAPERS = ['Jang', 'Dawn', 'Express', 'The News', 'Nawa-i-Waqt', 'Business Recorder'];
const ORGS = ['FPSC', 'PPSC', 'NTS', 'SPSC', 'KPPSC', 'BPSC', 'Pak Army', 'Police'];
const PROFESSIONS = ['Teaching', 'Healthcare', 'Engineering', 'IT', 'Banking', 'Clerical', 'Defence', 'Sales'];

function slugify(s: string) {
  return s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function loadScrapedJobs() {
  try {
    const filePath = path.join(process.cwd(), 'jobs.json');
    if (!fs.existsSync(filePath)) return [];
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    if (!Array.isArray(raw)) return [];
    return raw.map((item: any, idx: number) => {
      const locParts = String(item.location || 'Pakistan').split(',');
      const city = locParts[0]?.trim() || 'Pakistan';
      return {
        slug: `scraped-${idx}-${slugify(item.title || 'job')}`,
        title: item.title || 'Job Opening',
        organization: item.organization || 'Private Organization',
        city,
        province: 'Pakistan',
        category: String(item.category || 'PRIVATE').toUpperCase(),
        bpsScale: null,
        vacancies: null,
        qualification: item.qualification || 'See Details',
        newspaper: 'Online Portal',
        deadline: item.last_date ? new Date(item.last_date) : null,
        tags: [city, item.category || 'Private'],
        sourceUrl: item.source_url || null,
        logo: item.logo || null,
      };
    });
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [dbJobs, dbTotal, dbTodayCount] = await Promise.all([
    prisma.job.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { publishedAt: 'desc' },
      take: 12,
      select: {
        slug: true, title: true, organization: true, city: true, province: true,
        category: true, bpsScale: true, vacancies: true, qualification: true,
        newspaper: true, deadline: true, tags: true,
      },
    }),
    prisma.job.count({ where: { status: 'PUBLISHED' } }),
    prisma.job.count({
      where: {
        status: 'PUBLISHED',
        publishedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      },
    }),
  ]);

  const scrapedJobs = loadScrapedJobs();
  const combinedJobs = [...scrapedJobs.slice(0, 30), ...dbJobs];
  const total = dbTotal + scrapedJobs.length;
  const todayCount = dbTodayCount + scrapedJobs.length;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema()) }}
      />

      <section className="hero">
        <div className="wrap">
          <div className="hero-kicker">Pakistan jobs desk &middot; updated every morning</div>
          <h1>
            Every government &amp; private job in Pakistan, <em>in one place.</em>
          </h1>
          <p className="sub">
            Verified listings from FPSC, PPSC, NTS, Pak Army, Police and all major newspapers —
            rewritten, structured and published the same day the ad appears.
          </p>

          <form className="searchbar" action="/search" method="get">
            <input
              type="search"
              name="q"
              placeholder='Search job title, department or city — e.g. "Lecturer Lahore"'
              aria-label="Search jobs"
            />
            <select name="province" aria-label="Province">
              <option value="">All Provinces</option>
              {PROVINCES.map((p) => (
                <option key={p} value={slugify(p)}>{p}</option>
              ))}
            </select>
            <select name="category" aria-label="Category">
              <option value="">All Categories</option>
              <option value="GOVERNMENT">Government</option>
              <option value="PRIVATE">Private</option>
              <option value="CONTRACT">Contract</option>
            </select>
            <button type="submit">Search Jobs</button>
          </form>

          <div className="hero-stats">
            <div><b>{total.toLocaleString()}</b><span>Active jobs</span></div>
            <div><b>{todayCount}</b><span>New today</span></div>
            <div><b>142</b><span>Departments</span></div>
            <div><b>6</b><span>Provinces covered</span></div>
          </div>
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
                <h2><span className="num">01</span> Latest Jobs</h2>
                <div className="meta">Sorted by date posted &middot; <Link className="more" href="/search">View all &rarr;</Link></div>
              </div>
              <div className="joblist">
                {combinedJobs.map((j) => <JobCard key={j.slug} job={j} />)}
              </div>
              <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE || ''} className="ad-inline" label="In-article ad · responsive" />
            </section>

            <section className="sec" id="by-city">
              <div className="sec-head"><h2><span className="num">02</span> Jobs by City</h2><div className="meta">Top hiring cities</div></div>
              <div className="catgrid">
                {CITIES.map((c) => (
                  <Link className="cat" key={c} href={`/city/${slugify(c)}`}><span>{c}</span><b>&rarr;</b></Link>
                ))}
              </div>
            </section>

            <section className="sec" id="by-province">
              <div className="sec-head"><h2><span className="num">03</span> Jobs by Province</h2><div className="meta">Federal &amp; provincial quotas</div></div>
              <div className="catgrid">
                {PROVINCES.map((p) => (
                  <Link className="cat" key={p} href={`/province/${slugify(p)}`}><span>{p}</span><b>&rarr;</b></Link>
                ))}
              </div>
            </section>

            <section className="sec" id="by-newspaper">
              <div className="sec-head"><h2><span className="num">04</span> Jobs by Newspaper</h2><div className="meta">Scanned every morning at 6:00 AM PKT</div></div>
              <div className="catgrid">
                {NEWSPAPERS.map((n) => (
                  <Link className="cat" key={n} href={`/newspaper/${slugify(n)}`}><span>{n}</span><b>&rarr;</b></Link>
                ))}
              </div>
            </section>

            <section className="sec" id="by-org">
              <div className="sec-head"><h2><span className="num">05</span> Jobs by Organization</h2><div className="meta">Testing agencies &amp; departments</div></div>
              <div className="catgrid">
                {ORGS.map((o) => (
                  <Link className="cat" key={o} href={`/organization/${slugify(o)}`}><span>{o}</span><b>&rarr;</b></Link>
                ))}
              </div>
            </section>

            <section className="sec" id="by-profession">
              <div className="sec-head"><h2><span className="num">06</span> Jobs by Profession</h2><div className="meta">Browse by field of work</div></div>
              <div className="catgrid">
                {PROFESSIONS.map((p) => (
                  <Link className="cat" key={p} href={`/profession/${slugify(p)}`}><span>{p}</span><b>&rarr;</b></Link>
                ))}
              </div>
            </section>
          </div>

          <aside className="side">
            <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || ''} className="ad-side" label="Sidebar · 300×250" />
            <div className="panel">
              <h4>Closing Soon <em>7 days</em></h4>
              <ul>
                {dbJobs.filter((j) => j.deadline).slice(0, 5).map((j) => (
                  <li key={j.slug}>
                    <Link href={`/jobs/${j.slug}`}>
                      {j.title.slice(0, 26)} <b>{j.deadline ? new Date(j.deadline).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'}</b>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="panel nl" id="alerts">
              <h4>Daily Job Alerts</h4>
              <p>One email each morning with every new government job in Pakistan.</p>
              <form action="/api/subscribe" method="post">
                <input type="email" name="email" placeholder="you@example.com" required />
                <button type="submit">Subscribe</button>
              </form>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
