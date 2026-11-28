import { PrismaClient } from '@prisma/client';
import { createHash } from 'crypto';

const prisma = new PrismaClient();

const hash = (s: string) => createHash('sha256').update(s).digest('hex');

const SEED = [
  {
    title: 'Assistant Director',
    organization: 'Federal Public Service Commission (FPSC)',
    department: 'Ministry of Finance',
    city: 'Islamabad',
    province: 'Islamabad Capital Territory',
    newspaper: 'The News',
    profession: 'Banking & Finance',
    category: 'GOVERNMENT' as const,
    bpsScale: 'BPS-17',
    vacancies: 46,
    qualification: "Bachelor's degree",
    ageMin: 22,
    ageMax: 30,
    salaryMin: 95000,
    salaryMax: 145000,
    deadline: new Date('2026-12-05T23:59:59+05:00'),
    applyUrl: 'https://www.fpsc.gov.pk/',
    tags: ['BPS-17', 'Federal', 'Finance'],
    descriptionHtml: `<h2>Job Overview</h2><p>The Federal Public Service Commission has opened applications for <strong>46 Assistant Director posts in BPS-17</strong> under the Ministry of Finance. This is a federal-level opportunity based in Islamabad, and it is one of the few BPS-17 openings this cycle that accepts a general bachelor's degree rather than requiring a specialised master's.</p><p>Assistant Directors at the Ministry of Finance work on budget preparation, expenditure monitoring, financial reporting and policy briefs.</p><h2>Eligibility Criteria</h2><ul><li>Bachelor's degree (14 years of education) from an HEC-recognised university.</li><li>Minimum second division; no third-division candidates.</li><li>Age 22 to 30 years, with standard provincial relaxations.</li></ul><h2>How to Apply</h2><ol><li>Open the FPSC online portal at fpsc.gov.pk.</li><li>Create your account and verify your email.</li><li>Complete your profile with education and documents.</li><li>Select the Assistant Director post and confirm your quota.</li><li>Pay the test fee via the generated challan.</li><li>Submit and download the PDF confirmation.</li></ol>`,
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
    category: 'GOVERNMENT' as const,
    bpsScale: 'BPS-17',
    vacancies: 214,
    qualification: 'MSc / BS Physics',
    ageMin: 21,
    ageMax: 30,
    deadline: new Date('2026-12-12T23:59:59+05:00'),
    applyUrl: 'https://ppsc.gop.pk/',
    tags: ['BPS-17', 'Teaching', 'Punjab'],
    descriptionHtml: `<h2>Job Overview</h2><p>The Punjab Public Service Commission has announced <strong>214 Lecturer Physics posts in BPS-17</strong> for the Higher Education Department across Punjab. This is one of the largest single teaching recruitment drives of the year.</p><h2>Eligibility Criteria</h2><ul><li>MSc or BS (Hons) in Physics from an HEC-recognised university.</li><li>Minimum second division throughout.</li><li>Age 21 to 30 years, with relaxation for women and special-quota candidates.</li></ul><h2>How to Apply</h2><ol><li>Register on the PPSC online portal.</li><li>Complete your profile and upload documents.</li><li>Select the Lecturer Physics post and pay the fee.</li><li>Submit before 12 December 2026.</li></ol>`,
    positions: [
      { title: 'Lecturer Physics (Male)', bps: 'BPS-17', posts: 120, quota: 'Open Merit', qualification: 'MSc / BS Physics' },
      { title: 'Lecturer Physics (Female)', bps: 'BPS-17', posts: 94, quota: 'Women Quota', qualification: 'MSc / BS Physics' },
    ],
  },
  {
    title: 'Junior Clerk',
    organization: 'National Testing Service (NTS)',
    department: 'Sindh Judicial Department',
    city: 'Karachi',
    province: 'Sindh',
    newspaper: 'Express',
    profession: 'Clerical & Admin',
    category: 'GOVERNMENT' as const,
    bpsScale: 'BPS-11',
    vacancies: 318,
    qualification: 'Intermediate',
    ageMin: 18,
    ageMax: 28,
    deadline: new Date('2026-12-18T23:59:59+05:00'),
    applyUrl: 'https://www.nts.org.pk/',
    tags: ['BPS-11', 'Clerical', 'Sindh'],
    descriptionHtml: `<h2>Job Overview</h2><p>NTS is conducting recruitment for <strong>318 Junior Clerk posts in BPS-11</strong> for the District and Sessions Courts across Sindh. The role involves record-keeping, filing and basic office administration.</p><h2>Eligibility Criteria</h2><ul><li>Intermediate (FA/FSc) from a recognised board.</li><li>Minimum typing speed of 30 words per minute.</li><li>Age 18 to 28 years.</li></ul><h2>How to Apply</h2><ol><li>Download the application form from nts.org.pk.</li><li>Fill the form and attach attested documents.</li><li>Deposit the test fee at a designated bank.</li><li>Send the complete application before 18 December 2026.</li></ol>`,
    positions: [
      { title: 'Junior Clerk', bps: 'BPS-11', posts: 318, quota: 'District-wise', qualification: 'Intermediate' },
    ],
  },
  {
    title: 'Software Engineer — Backend',
    organization: 'Systems Limited',
    department: 'Digital Engineering Division',
    city: 'Lahore',
    province: 'Punjab',
    newspaper: 'Dawn',
    profession: 'IT & Software',
    category: 'PRIVATE' as const,
    vacancies: 12,
    qualification: 'BS Computer Science',
    salaryMin: 180000,
    salaryMax: 350000,
    deadline: new Date('2026-12-20T23:59:59+05:00'),
    applyUrl: 'https://www.systemsltd.com/careers',
    tags: ['IT', 'Node.js', 'Hybrid'],
    descriptionHtml: `<h2>Job Overview</h2><p>Systems Limited is hiring <strong>12 backend software engineers</strong> for its Digital Engineering Division in Lahore. You will build and maintain Node.js services that power enterprise client platforms.</p><h2>Requirements</h2><ul><li>BS Computer Science or equivalent from an HEC-recognised university.</li><li>2+ years of experience with Node.js, TypeScript and PostgreSQL.</li><li>Familiarity with Docker and CI/CD pipelines.</li></ul><h2>How to Apply</h2><ol><li>Visit the Systems Limited careers page.</li><li>Search for &quot;Software Engineer — Backend&quot;.</li><li>Upload your CV and complete the application form.</li></ol>`,
    positions: [
      { title: 'Software Engineer (Backend)', posts: 8, qualification: 'BS CS' },
      { title: 'Senior Software Engineer (Backend)', posts: 4, qualification: 'BS CS + 5 yrs' },
    ],
  },
  {
    title: 'Staff Nurse',
    organization: 'Khyber Pakhtunkhwa Public Service Commission (KPPSC)',
    department: 'Health Department',
    city: 'Peshawar',
    province: 'Khyber Pakhtunkhwa',
    newspaper: 'Jang',
    profession: 'Healthcare & Nursing',
    category: 'GOVERNMENT' as const,
    bpsScale: 'BPS-16',
    vacancies: 540,
    qualification: 'BSc Nursing / Diploma',
    ageMin: 20,
    ageMax: 32,
    deadline: new Date('2026-12-15T23:59:59+05:00'),
    applyUrl: 'https://www.kppsc.gov.pk/',
    tags: ['BPS-16', 'Healthcare', 'KPK'],
    descriptionHtml: `<h2>Job Overview</h2><p>KPPSC has announced <strong>540 Staff Nurse posts in BPS-16</strong> for the Health Department across Khyber Pakhtunkhwa. Postings are available at district headquarters hospitals and rural health centres.</p><h2>Eligibility Criteria</h2><ul><li>BSc Nursing or a three-year Diploma in General Nursing with a valid PNC licence.</li><li>Age 20 to 32 years.</li><li>Domicile of Khyber Pakhtunkhwa required for provincial quota posts.</li></ul><h2>How to Apply</h2><ol><li>Register on the KPPSC online portal.</li><li>Upload your nursing diploma, PNC licence and CNIC.</li><li>Pay the fee and submit before 15 December 2026.</li></ol>`,
    positions: [
      { title: 'Staff Nurse (Female)', bps: 'BPS-16', posts: 420, quota: 'Open Merit', qualification: 'BSc Nursing / Diploma' },
      { title: 'Staff Nurse (Male)', bps: 'BPS-16', posts: 120, quota: 'Open Merit', qualification: 'BSc Nursing / Diploma' },
    ],
  },
  {
    title: 'Accounts Officer — Contract',
    organization: 'Sui Southern Gas Company (SSGC)',
    department: 'Finance Wing',
    city: 'Karachi',
    province: 'Sindh',
    newspaper: 'Dawn',
    profession: 'Banking & Finance',
    category: 'CONTRACT' as const,
    vacancies: 8,
    qualification: 'ACCA / MBA Finance',
    salaryMin: 120000,
    salaryMax: 200000,
    deadline: new Date('2026-12-10T23:59:59+05:00'),
    applyUrl: 'https://www.ssgc.com.pk/careers/',
    tags: ['Finance', 'Contract', 'Sindh'],
    descriptionHtml: `<h2>Job Overview</h2><p>SSGC is hiring <strong>8 Accounts Officers on a two-year contract</strong> for its Finance Wing in Karachi. The role covers ledger reconciliation, vendor payments and monthly financial reporting.</p><h2>Requirements</h2><ul><li>ACCA, CA (Inter) or MBA Finance.</li><li>2+ years of relevant experience in a similar role.</li><li>Strong command of Excel and ERP systems.</li></ul><h2>How to Apply</h2><ol><li>Visit the SSGC careers page.</li><li>Download and complete the application form.</li><li>Email the form with your CV before 10 December 2026.</li></ol>`,
    positions: [
      { title: 'Accounts Officer', posts: 8, qualification: 'ACCA / MBA Finance' },
    ],
  },
];

async function main() {
  console.log('Seeding JobKhabri.pk…');

  for (const s of SEED) {
    const slugBase = `${s.title} ${s.organization} ${s.city}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const sourceHash = hash(slugBase);

    const existing = await prisma.job.findUnique({ where: { sourceHash } });
    if (existing) {
      console.log(`  skip  ${s.title}`);
      continue;
    }

    await prisma.job.create({
      data: {
        slug: slugBase,
        title: s.title,
        organization: s.organization,
        organizationSlug: s.organization.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        department: s.department,
        city: s.city,
        citySlug: s.city.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        province: s.province,
        provinceSlug: s.province.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        newspaper: s.newspaper,
        newspaperSlug: s.newspaper.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        profession: s.profession,
        professionSlug: s.profession.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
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
        sourceName: s.newspaper,
        sourceHash,
        tags: s.tags,
        deadline: s.deadline,
        positions: { create: s.positions.map((p, i) => ({ ...p, sortOrder: i })) },
      },
    });
    console.log(`  create ${s.title}`);
  }

  console.log('Done.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
