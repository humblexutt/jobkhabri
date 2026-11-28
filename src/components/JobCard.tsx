import Link from 'next/link';
import { fmtDate, daysLeft } from '@/lib/seo';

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
};

const badgeClass: Record<string, string> = {
  GOVERNMENT: 'gov',
  PRIVATE: 'private',
  CONTRACT: 'contract',
  INTERNSHIP: 'contract',
};

export default function JobCard({ job }: { job: JobCardData }) {
  const left = daysLeft(job.deadline);
  const urgent = left !== null && left >= 0 && left <= 7;

  return (
    <article className="job">
      <div className="job-top">
        <div>
          <h3>
            <Link href={`/jobs/${job.slug}`}>
              {job.title}
              {job.bpsScale ? ` (${job.bpsScale})` : ''}
              {job.vacancies ? ` — ${job.vacancies} Posts` : ''}
            </Link>
          </h3>
          <div className="org">
            <b>{job.organization}</b> &middot; {job.city}, {job.province}
          </div>
        </div>
        <span className={`badge ${badgeClass[job.category] || 'gov'}`}>
          {job.category.charAt(0) + job.category.slice(1).toLowerCase()}
        </span>
      </div>
      <div className="job-meta">
        <span>&#128205; <i>{job.city}</i></span>
        {job.vacancies ? <span>&#128188; <i>{job.vacancies} vacancies</i></span> : null}
        {job.qualification ? <span>&#127891; <i>{job.qualification}</i></span> : null}
        {job.newspaper ? <span>&#128197; <i>{job.newspaper}</i></span> : null}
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
