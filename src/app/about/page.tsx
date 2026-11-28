import type { Metadata } from 'next';
import { organizationSchema } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'JobKhabri.pk is an independent Pakistani job portal publishing verified government and private job listings daily.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema()) }} />
      <section className="page-head">
        <div className="wrap">
          <h1>About JobKhabri.pk</h1>
          <p>An independent job information desk built for Pakistani job seekers — no registration walls, no paid unlocks, no clutter.</p>
          <div className="upd">Last updated: 27 November 2026</div>
        </div>
      </section>
      <main className="wrap">
        <div className="legal">
          <h2>Why we exist</h2>
          <p>Every morning, thousands of job advertisements appear across Pakistan&apos;s Urdu and English newspapers, on provincial public service commission websites, and in testing-agency notices. Most of them are printed as dense, low-resolution scans that are hard to read on a phone, impossible to search, and easy to miss.</p>
          <p>JobKhabri.pk was built to fix that. We collect those advertisements, extract the details that actually matter — post name, BPS scale, number of vacancies, qualification, age limit, and closing date — and publish them in a clean, structured format that loads fast on a mobile connection.</p>

          <h2>What we publish</h2>
          <ul>
            <li><strong>Government jobs</strong> from FPSC, PPSC, SPSC, KPPSC, BPSC and federal ministries.</li>
            <li><strong>Testing agency notices</strong> from NTS, PTS, CTS and similar bodies.</li>
            <li><strong>Defence and police recruitment</strong> including Pak Army, Rangers and provincial police forces.</li>
            <li><strong>Private sector vacancies</strong> from companies advertising in Dawn, Jang, Express, The News and Nawa-i-Waqt.</li>
          </ul>

          <h2>How we work</h2>
          <ol>
            <li><strong>Collection.</strong> We monitor newspaper job sections and official recruitment portals every morning.</li>
            <li><strong>Verification.</strong> Each listing is cross-checked against the original advertisement. Where a detail is not clearly stated in the source, we mark it as <em>[Check Official Ad]</em> rather than guessing.</li>
            <li><strong>Rewriting.</strong> Every description is written in our own words. We never republish scanned advertisement text verbatim, and we always link back to the official application channel.</li>
          </ol>

          <h2>What we are not</h2>
          <div className="box">
            <p style={{ margin: 0 }}><strong>JobKhabri.pk is not a recruitment agency and is not affiliated with any government department, commission or company.</strong> We do not collect application fees, we do not process applications on anyone&apos;s behalf, and we never ask candidates to send money to secure a job.</p>
          </div>

          <h2>Our commitment to accuracy</h2>
          <p>Job listings change. Deadlines get extended, posts get cancelled, and eligibility criteria get revised. We update listings when we learn of a change, but the official advertisement always takes precedence over anything published here.</p>
        </div>
      </main>
    </>
  );
}
