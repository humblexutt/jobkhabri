import { SITE_URL, SITE_NAME, jobUrl } from './seo';

type JobForSchema = {
  slug: string;
  title: string;
  organization: string;
  organizationSlug: string;
  city: string;
  province: string;
  descriptionHtml: string;
  bpsScale?: string | null;
  vacancies?: number | null;
  qualification?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  publishedAt: Date;
  deadline?: Date | null;
  applyUrl?: string | null;
  category: string;
  positions?: { title: string; bps?: string | null; posts?: number | null }[];
};

/**
 * Google JobPosting structured data.
 * Docs: https://developers.google.com/search/docs/appearance/structured-data/job-posting
 *
 * Required: title, description, datePosted, hiringOrganization, jobLocation.
 * validThrough is strongly recommended — Google drops expired jobs from the
 * rich result once it passes.
 */
export function jobPostingSchema(job: JobForSchema) {
  const employmentType =
    job.category === 'CONTRACT' ? 'CONTRACTOR' : job.category === 'INTERNSHIP' ? 'INTERN' : 'FULL_TIME';

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org/',
    '@type': 'JobPosting',
    title: job.bpsScale ? `${job.title} (${job.bpsScale})` : job.title,
    description: job.descriptionHtml,
    identifier: {
      '@type': 'PropertyValue',
      name: SITE_NAME,
      value: job.slug,
    },
    datePosted: job.publishedAt.toISOString().split('T')[0],
    employmentType,
    hiringOrganization: {
      '@type': 'Organization',
      name: job.organization,
      sameAs: `${SITE_URL}/organization/${job.organizationSlug}`,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.city,
        addressRegion: job.province,
        addressCountry: 'PK',
      },
    },
    applicantLocationRequirements: { '@type': 'Country', name: 'Pakistan' },
    directApply: false,
    url: jobUrl(job.slug),
  };

  if (job.deadline) {
    // End of the closing day, Pakistan time.
    const end = new Date(job.deadline);
    end.setHours(23, 59, 59, 0);
    schema.validThrough = end.toISOString();
  }

  if (job.vacancies) schema.totalJobOpenings = job.vacancies;

  if (job.salaryMin || job.salaryMax) {
    schema.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: 'PKR',
      value: {
        '@type': 'QuantitativeValue',
        ...(job.salaryMin ? { minValue: job.salaryMin } : {}),
        ...(job.salaryMax ? { maxValue: job.salaryMax } : {}),
        unitText: 'MONTH',
      },
    };
  }

  if (job.qualification) {
    schema.educationRequirements = {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: job.qualification,
    };
  }

  return schema;
}

/** Breadcrumb trail for job detail pages. */
export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

/** Site-level WebSite + SearchAction (enables the sitelinks search box). */
export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}

/** Organization schema for the About page. */
export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description: 'Independent Pakistani job portal publishing verified government and private job listings daily.',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Lahore',
      addressRegion: 'Punjab',
      addressCountry: 'PK',
    },
  };
}
