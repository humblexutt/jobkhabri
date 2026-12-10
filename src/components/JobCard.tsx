import Link from 'next/link';
import { fmtDate, daysLeft, displayTitle } from '@/lib/seo';

type JobCardData = {
  slug: string;
  title: string;
  organization: string;
  city: string;
  province: string;
  category: string;
  bpsScale?: string | null;
  vacancies?: number | null;
  qualification?: string | null;
  newspaper?: string | null;
  deadline?: Date | null;
  tags?: string[];
  sourceUrl?: string | null;
  logo?: string | null;
};

const badgeClass: Record<string, string> = {
  GOVERNMENT: 'gov',
  PRIVATE: 'private',
  CONTRACT: 'contract',
  INTERNSHIP: 'contract',
  REMOTE: 'private',
};

export default function JobCard({ job }: { job: JobCardData }) {
  const left = daysLeft(job.deadline);
  const urgent = left !== null && left >= 0 && left <= 7;
  const isExternal = Boolean(job.sourceUrl && job.sourceUrl.startsWith('http'));

  return (
    <article className="job">
      <div className="job-top">
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          {job.logo ? (
            <img
              src={job.logo}
              alt={job.organization}
              style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'contain', background: '#fff', padding: 2, flexShrink: 0 }}
            />
          ) : null}
          <div>
            <h3>
              {isExternal ? (
                <a href={job.sourceUrl!} target="_blank" rel="noopener noreferrer">
                  {job.title}
                </a>
              ) : (
                <Link href={`/jobs/${job.slug}`}>{displayTitle(job)}</Link>
              )}
            </h3>
            <div className="org">
              <b>{job.organization}</b> &middot; {job.city}, {job.province}
            </div>
          </div>
        </div>
        <span className={`badge ${badgeClass[job.category] || 'gov'}`}>
          {job.category.charAt(0) + job.category.slice(1).toLowerCase()}
        </span>
      </div>
      <div className="job-meta">
        <span>📍 <i>{job.city}</i></span>
        {job.vacancies ? <span>💼 <i>{job.vacancies} vacancies</i></span> : null}
        {job.qualification ? <span>🎓 <i>{job.qualification}</i></span> : null}
        {job.newspaper ? <span>📅 <i>{job.newspaper}</i></span> : null}
      </div>
      <div className="job-foot">
        <div className="tags">
          {(job.tags || []).slice(0, 3).map((t) => (
            <span className="tag" key={t}>{t}</span>
          ))}
        </div>
        <div className={`deadline${urgent ? ' urgent' : ''}`}>
          Last date: <b>{fmtDate(job.deadline)}</b>
        </div>
      </div>
    </article>
  );
}
