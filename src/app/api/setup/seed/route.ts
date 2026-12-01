import { NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { prisma } from '@/lib/db';

/**
 * POST /api/setup/seed
 * ------------------------------------------------------------------
 * Browser se 6 sample jobs daalne ke liye — taake site khaali na lage.
 * Body: { "secret": "<SETUP_SECRET>" }
 *
 * Ye wahi data hai jo prisma/seed.ts mein hai, lekin Vercel par
 * `npm run db:seed` nahi chalta, is liye yahan API se daal rahe hain.
 * sourceHash unique hai, is liye dobara chalane par duplicate nahi bante.
 */

const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

type SeedJob = {
  title: string;
  organization: string;
  department?: string;
  city: string;
  province: string;
  newspaper?: string;
  profession?: string;
  category: 'GOVERNMENT' | 'PRIVATE' | 'CONTRACT' | 'INTERNSHIP';
  bpsScale?: string;
  vacancies?: number;
  qualification?: string;
  ageMin?: number;
  ageMax?: number;
  salaryMin?: number;
  salaryMax?: number;
  deadline?: string;
  applyUrl?: string;
  tags: string[];
  descriptionHtml: string;
  positions: { title: string; bps?: string; posts?: number; quota?: string; qualification?: string }[];
};

const SEED: SeedJob[] = [
  {
    title: 'Assistant Director',
    organization: 'Federal Public Service Commission (FPSC)',
    department: 'Ministry of Finance',
    city: 'Islamabad',
    province: 'Islamabad Capital Territory',
    newspaper: 'The News',
    profession: 'Banking & Finance',
    category: 'GOVERNMENT',
    bpsScale: 'BPS-17',
    vacancies: 46,
    qualification: "Bachelor's degree",
    ageMin: 22,
    ageMax: 30,
    salaryMin: 95000,
    salaryMax: 145000,
    deadline: '2026-12-05T23:59:59+05:00',
    applyUrl: 'https://www.fpsc.gov.pk/',
    tags: ['BPS-17', 'Federal', 'Finance'],
    descriptionHtml:
      '<h2>Job Overview</h2><p>The Federal Public Service Commission has opened applications for <strong>46 Assistant Director posts in BPS-17</strong> under the Ministry of Finance. This is a federal-level opportunity based in Islamabad, and it is one of the few BPS-17 openings this cycle that accepts a general bachelor\'s degree rather than requiring a specialised master\'s.</p><p>Assistant Directors at the Ministry of Finance work on budget preparation, expenditure monitoring, financial reporting and policy briefs.</p><h2>Eligibility Criteria</h2><ul><li>Bachelor\'s degree (14 years of education) from an HEC-recognised university.</li><li>Minimum second division; no third-division candidates.</li><li>Age 22 to 30 years, with standard provincial relaxations.</li></ul>',
    positions: [
      { title: 'Assistant Director (Finance)', bps: 'BPS-17', posts: 18, quota: 'Merit', qualification: "B.Com / BBA / Bachelor's" },
      { title: 'Assistant Director (Accounts)', bps: 'BPS-17', posts: 12, quota: 'Punjab', qualification: "Bachelor's in Commerce" },
      { title: 'Assistant Director (Budget)', bps: 'BPS-17', posts: 8, quota: 'Sindh', qualification: "Bachelor's (any discipline)" },
      { title: 'Assistant Director (Audit)', bps: 'BPS-17', posts: 5, quota: 'KPK', qualification: "Bachelor's in Accounting" },
      { title: 'Assistant Director (Admin)', bps: 'BPS-17', posts: 3, quota: 'Balochistan', qualification: "Bachelor's (any discipline)" },
    ],
  },
  {
    title: 'Lecturer Physics',
    organization: 'Punjab Public Service Commission (PPSC)',
    department: 'Higher Education Department',
    city: 'Lahore',
    province: 'Punjab',
    newspaper: 'Jang',
    profession: 'Teaching & Education',
    category: 'GOVERNMENT',
    bpsScale: 'BPS-17',
    vacancies: 214,
    qualification: 'MSc / BS Physics',
    ageMin: 21,
    ageMax: 30,
    salaryMin: 85000,
    salaryMax: 130000,
    deadline: '2026-12-12T23:59:59+05:00',
    applyUrl: 'https://ppsc.gop.pk/',
    tags: ['BPS-17', 'Punjab', 'Teaching'],
    descriptionHtml:
      '<h2>Job Overview</h2><p>The Punjab Public Service Commission is recruiting <strong>214 Lecturers in Physics (BPS-17)</strong> for government colleges across the province. This is one of the largest single-subject teaching intakes of the year, and the posts are spread across all nine divisions of Punjab.</p><h2>Eligibility Criteria</h2><ul><li>MSc or BS (Hons) in Physics from an HEC-recognised university.</li><li>No prior teaching experience required for fresh graduates.</li><li>Age 21 to 30 years, with a five-year general age relaxation.</li></ul>',
    positions: [
      { title: 'Lecturer Physics (Male)', bps: 'BPS-17', posts: 120, quota: 'Open Merit', qualification: 'MSc / BS Physics' },
      { title: 'Lecturer Physics (Female)', bps: 'BPS-17', posts: 94, quota: 'Open Merit', qualification: 'MSc / BS Physics' },
    ],
  },
  {
    title: 'Junior Clerk',
    organization: 'National Testing Service (NTS)',
    department: 'District Health Authority',
    city: 'Karachi',
    province: 'Sindh',
    newspaper: 'Express',
    profession: 'Administration',
    category: 'GOVERNMENT',
    bpsScale: 'BPS-11',
    vacancies: 88,
    qualification: 'Intermediate',
    ageMin: 18,
    ageMax: 28,
    salaryMin: 32000,
    salaryMax: 45000,
    deadline: '2026-12-08T23:59:59+05:00',
    applyUrl: 'https://www.nts.org.pk/',
    tags: ['BPS-11', 'Sindh', 'Clerical'],
    descriptionHtml:
      '<h2>Job Overview</h2><p>NTS is conducting recruitment for <strong>88 Junior Clerk posts (BPS-11)</strong> in the District Health Authority, Karachi. These are permanent provincial posts with standard government benefits, and the entry requirement is only Intermediate — making this one of the more accessible openings in this cycle.</p><h2>Eligibility Criteria</h2><ul><li>Intermediate (FA / FSc / ICS) from a recognised board.</li><li>Minimum typing speed of 30 words per minute.</li><li>Age 18 to 28 years.</li></ul>',
    positions: [
      { title: 'Junior Clerk', bps: 'BPS-11', posts: 60, quota: 'Sindh Urban', qualification: 'Intermediate + typing' },
      { title: 'Junior Clerk (Accounts)', bps: 'BPS-11', posts: 28, quota: 'Sindh Rural', qualification: 'I.Com preferred' },
    ],
  },
  {
    title: 'Sub Inspector Police',
    organization: 'Khyber Pakhtunkhwa Public Service Commission (KPPSC)',
    department: 'Police Department',
    city: 'Peshawar',
    province: 'Khyber Pakhtunkhwa',
    newspaper: 'Dawn',
    profession: 'Law Enforcement',
    category: 'GOVERNMENT',
    bpsScale: 'BPS-14',
    vacancies: 156,
    qualification: "Bachelor's degree",
    ageMin: 20,
    ageMax: 28,
    salaryMin: 55000,
    salaryMax: 80000,
    deadline: '2026-12-18T23:59:59+05:00',
    applyUrl: 'https://www.kppsc.gov.pk/',
    tags: ['BPS-14', 'KPK', 'Police'],
    descriptionHtml:
      '<h2>Job Overview</h2><p>KPPSC has announced <strong>156 Sub Inspector posts (BPS-14)</strong> in the Khyber Pakhtunkhwa Police. Selection involves a written test, a physical endurance test and an interview, and successful candidates are posted across the province after training at the Police Training College.</p><h2>Eligibility Criteria</h2><ul><li>Bachelor\'s degree from an HEC-recognised university.</li><li>Minimum height 5 feet 7 inches (male) / 5 feet 2 inches (female).</li><li>Age 20 to 28 years.</li></ul>',
    positions: [
      { title: 'Sub Inspector (Investigation)', bps: 'BPS-14', posts: 96, quota: 'Open Merit', qualification: "Bachelor's" },
      { title: 'Sub Inspector (General)', bps: 'BPS-14', posts: 60, quota: 'Open Merit', qualification: "Bachelor's" },
    ],
  },
  {
    title: 'Staff Nurse',
    organization: 'Balochistan Public Service Commission (BPSC)',
    department: 'Health Department',
    city: 'Quetta',
    province: 'Balochistan',
    newspaper: 'Nawa-i-Waqt',
    profession: 'Healthcare',
    category: 'GOVERNMENT',
    bpsScale: 'BPS-16',
    vacancies: 120,
    qualification: 'BSc Nursing / Diploma in Nursing',
    ageMin: 20,
    ageMax: 35,
    salaryMin: 48000,
    salaryMax: 72000,
    deadline: '2026-12-22T23:59:59+05:00',
    applyUrl: 'https://bpsc.gob.pk/',
    tags: ['BPS-16', 'Balochistan', 'Health'],
    descriptionHtml:
      '<h2>Job Overview</h2><p>The Balochistan Public Service Commission is hiring <strong>120 Staff Nurses (BPS-16)</strong> for the provincial Health Department. Posts are available at district headquarters hospitals in Quetta, Gwadar, Turbat and Zhob, and the department offers accommodation to nurses posted outside their home district.</p><h2>Eligibility Criteria</h2><ul><li>BSc Nursing (4 years) or Diploma in Nursing with a valid PNC licence.</li><li>Registration with the Pakistan Nursing Council is mandatory.</li><li>Age 20 to 35 years.</li></ul>',
    positions: [
      { title: 'Staff Nurse (Female)', bps: 'BPS-16', posts: 90, quota: 'Open Merit', qualification: 'BSc Nursing / Diploma' },
      { title: 'Staff Nurse (Male)', bps: 'BPS-16', posts: 30, quota: 'Open Merit', qualification: 'BSc Nursing / Diploma' },
    ],
  },
  {
    title: 'Software Engineer',
    organization: 'Punjab Information Technology Board (PITB)',
    department: 'IT Operations',
    city: 'Lahore',
    province: 'Punjab',
    newspaper: 'The News',
    profession: 'Information Technology',
    category: 'CONTRACT',
    bpsScale: 'Contract',
    vacancies: 25,
    qualification: 'BS Computer Science',
    ageMin: 22,
    ageMax: 35,
    salaryMin: 120000,
    salaryMax: 220000,
    deadline: '2026-12-15T23:59:59+05:00',
    applyUrl: 'https://pitb.gov.pk/',
    tags: ['Contract', 'Punjab', 'IT'],
    descriptionHtml:
      '<h2>Job Overview</h2><p>PITB is hiring <strong>25 Software Engineers</strong> on a two-year renewable contract for its public-sector digitisation projects. The roles are based at the Arfa Software Technology Park in Lahore and cover full-stack development, mobile applications and data engineering.</p><h2>Eligibility Criteria</h2><ul><li>BS Computer Science / Software Engineering from an HEC-recognised university.</li><li>Two years of professional experience in a modern web stack.</li><li>Age 22 to 35 years.</li></ul>',
    positions: [
      { title: 'Software Engineer (Full Stack)', bps: 'Contract', posts: 12, quota: 'Open Merit', qualification: 'BS CS / SE' },
      { title: 'Software Engineer (Mobile)', bps: 'Contract', posts: 8, quota: 'Open Merit', qualification: 'BS CS / SE' },
      { title: 'Data Engineer', bps: 'Contract', posts: 5, quota: 'Open Merit', qualification: 'BS CS / Data Science' },
    ],
  },
];

export async function POST(req: Request) {
  const expected = process.env.SETUP_SECRET;
  if (!expected) {
    return NextResponse.json({ error: 'Setup is disabled' }, { status: 404 });
  }

  let body: { secret?: string } = {};
  try {
    body = await req.json();
  } catch {
    /* ignore */
  }
  if (body.secret !== expected) {
    return NextResponse.json({ error: 'Ghalat secret.' }, { status: 401 });
  }

  let created = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const s of SEED) {
    try {
      const base = slugify(`${s.title} ${s.organization} ${s.city}`);
      const sourceHash = hash(base);

      const existing = await prisma.job.findUnique({ where: { sourceHash } });
      if (existing) {
        skipped++;
        continue;
      }

      let jobSlug = base;
      let n = 1;
      while (await prisma.job.findUnique({ where: { slug: jobSlug } })) {
        jobSlug = `${base}-${++n}`;
      }

      await prisma.job.create({
        data: {
          slug: jobSlug,
          title: s.title,
          organization: s.organization,
          organizationSlug: slugify(s.organization),
          department: s.department ?? null,
          city: s.city,
          citySlug: slugify(s.city),
          province: s.province,
          provinceSlug: slugify(s.province),
          newspaper: s.newspaper ?? null,
          newspaperSlug: s.newspaper ? slugify(s.newspaper) : null,
          profession: s.profession ?? null,
          professionSlug: s.profession ? slugify(s.profession) : null,
          category: s.category,
          status: 'PUBLISHED',
          bpsScale: s.bpsScale ?? null,
          vacancies: s.vacancies ?? null,
          qualification: s.qualification ?? null,
          ageMin: s.ageMin ?? null,
          ageMax: s.ageMax ?? null,
          salaryMin: s.salaryMin ?? null,
          salaryMax: s.salaryMax ?? null,
          descriptionHtml: s.descriptionHtml,
          applyUrl: s.applyUrl ?? null,
          sourceName: s.newspaper ?? 'Sample',
          sourceHash,
          tags: s.tags,
          deadline: s.deadline ? new Date(s.deadline) : null,
          positions: {
            create: s.positions.map((p, i) => ({ ...p, sortOrder: i })),
          },
        },
      });
      created++;
    } catch (e) {
      errors.push(`${s.title}: ${(e as Error).message}`);
    }
  }

  return NextResponse.json({
    ok: errors.length === 0,
    created,
    skipped,
    errors,
    next: 'Ab site kholein — 6 sample jobs nazar aayenge.',
  });
}
