import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AdSlot from '@/components/AdSlot';
import { SITE_URL } from '@/lib/seo';

/**
 * /guides/[slug]
 * ------------------------------------------------------------------
 * Original editorial content. This is the layer that gets an AdSense
 * application approved — a site made only of auto-generated job listings
 * is rejected as "low value content".
 *
 * Add a new guide by appending an entry to GUIDES below.
 */

type Guide = {
  slug: string;
  title: string;
  h1: string;
  description: string;
  updated: string;
  readMins: number;
  body: string;
};

const GUIDES: Guide[] = [
  {
    slug: 'cv-writing',
    title: 'CV Writing Guide for Pakistan 2026 — Format, Examples & Mistakes',
    h1: 'How to write a CV that gets shortlisted in Pakistan',
    description:
      'A practical CV guide for Pakistani job seekers: the right format, what to include for government vs private jobs, and the mistakes that get CVs rejected.',
    updated: '2026-12-01',
    readMins: 7,
    body: `
<h2>Why most CVs in Pakistan never get read</h2>
<p>A recruiter in Lahore or Karachi opens dozens of CVs for a single post. Most are rejected in under thirty seconds, and almost never because the candidate is unqualified. They are rejected because the CV makes the reader work too hard to find the answer to one question: <strong>does this person meet the criteria in the advertisement?</strong></p>
<p>Your CV is not an autobiography. It is a one-page argument that you satisfy a specific set of requirements. Everything that does not serve that argument should be cut.</p>

<h2>The format that works</h2>
<p>For almost every job in Pakistan — government or private — a single-page, reverse-chronological CV is the safest choice. Two pages are acceptable only if you have more than eight years of experience.</p>
<ol>
  <li><strong>Header.</strong> Your full name as printed on your CNIC, one phone number, one email address, city. No photograph unless the advertisement asks for one.</li>
  <li><strong>Objective (two lines maximum).</strong> Name the post you are applying for. "Seeking the post of Junior Clerk (BPS-11) advertised in Daily Jang on 28 November 2026" is far stronger than "seeking a challenging position in a reputable organisation".</li>
  <li><strong>Education.</strong> Most recent first. Degree, institution, year, marks or CGPA. If your degree is from a foreign university, state its HEC equivalence.</li>
  <li><strong>Experience.</strong> Most recent first. Job title, organisation, dates, and two or three bullet points describing what you actually did — with numbers where you have them.</li>
  <li><strong>Skills.</strong> Only skills you could demonstrate in an interview. Typing speed, software you use daily, languages.</li>
  <li><strong>Certifications and tests.</strong> NTS, PPSC, FPSC results if relevant. This matters enormously for government posts.</li>
</ol>

<h2>Government jobs need a different CV</h2>
<p>Public Service Commission recruitment is a scoring exercise, not a judgement call. A screening officer works down a checklist: degree, division, age, domicile, quota, experience. Make that checklist trivially easy to tick.</p>
<ul>
  <li>State your <strong>division or grade</strong> for every degree. "Second Division" or "CGPA 3.2/4.0" — not just the degree name.</li>
  <li>State your <strong>domicile district</strong> explicitly. It decides your provincial quota.</li>
  <li>State your <strong>date of birth</strong>, because age limits are hard cut-offs.</li>
  <li>List <strong>exact dates</strong> of experience in DD/MM/YYYY. "Two years" is not verifiable; "01/03/2023 to 28/02/2025" is.</li>
</ul>

<h2>The five mistakes that get a CV rejected</h2>
<ol>
  <li><strong>A generic objective.</strong> If the same CV could be sent to ten different employers, it is too generic.</li>
  <li><strong>No dates.</strong> Gaps without explanation read as concealment.</li>
  <li><strong>Skills you cannot defend.</strong> "Expert in MS Excel" invites a question you may not want.</li>
  <li><strong>Wrong file format.</strong> Send a PDF unless the advertisement demands otherwise. A .docx opens differently on every machine.</li>
  <li><strong>A filename like "cv final new.pdf".</strong> Use <em>FirstName-LastName-Post-Applied.pdf</em>.</li>
</ol>

<h2>Before you send it</h2>
<p>Read the advertisement one more time and tick off every requirement it lists. If a requirement is not on your CV, add it. If something on your CV does not relate to any requirement, consider removing it. Then check your email address is professional, your phone number is correct, and the file opens on a phone — because that is where most recruiters will first see it.</p>
`,
  },
  {
    slug: 'interview-tips',
    title: 'Job Interview Tips for Pakistan 2026 — Questions, Answers & Preparation',
    h1: 'How to prepare for a job interview in Pakistan',
    description:
      'Interview preparation for Pakistani candidates: the questions actually asked, how to answer them, what to bring, and how government panel interviews differ.',
    updated: '2026-12-01',
    readMins: 8,
    body: `
<h2>What the interviewer is actually deciding</h2>
<p>Three questions run through every interview, whether it is a two-person meeting at a private company in Karachi or a five-member panel at a Public Service Commission: <strong>can you do the job, will you stay, and will you be difficult to manage?</strong> Every answer you give is evidence for or against one of those three.</p>

<h2>The questions you will be asked</h2>
<h3>"Tell me about yourself."</h3>
<p>This is not an invitation to narrate your life. Give ninety seconds: what you studied, what you have done since, and why you are sitting in this room. End on the post you applied for.</p>

<h3>"Why do you want this job?"</h3>
<p>Weak answer: "Because it is a government job and government jobs are secure." Strong answer: name something specific about the department's work and connect it to something you have actually done.</p>

<h3>"What are your weaknesses?"</h3>
<p>Name a real one and say what you are doing about it. "I used to underestimate how long documentation takes, so now I build a buffer into every timeline" is credible. "I am a perfectionist" is not.</p>

<h3>"Where do you see yourself in five years?"</h3>
<p>For a government post, the honest and correct answer is: in this department, having taken on more responsibility. Ambition to leave in two years is a reason not to hire you.</p>

<h3>"Why should we select you over other candidates?"</h3>
<p>Do not compare yourself to others. State the two or three requirements in the advertisement and show, with evidence, that you meet them.</p>

<h2>Panel interviews at a Public Service Commission</h2>
<p>A PPSC or FPSC panel is testing composure and subject knowledge, not personality fit. Practical points that catch candidates out:</p>
<ul>
  <li>Answer in the language the question was asked in. Switching mid-answer looks evasive.</li>
  <li>If you do not know something, say so plainly and move on. Guessing is penalised far more heavily than admitting a gap.</li>
  <li>Know your own application form. Panels routinely ask about a subject you studied in your degree, or a line from your experience letter.</li>
  <li>Bring every original document the call letter lists, plus one photocopy set. Missing a document can end the interview before it starts.</li>
</ul>

<h2>What to bring</h2>
<ol>
  <li>Printed call letter or interview invitation.</li>
  <li>CNIC original plus two photocopies.</li>
  <li>All educational certificates and transcripts, originals.</li>
  <li>Experience letters, originals.</li>
  <li>Two passport-size photographs.</li>
  <li>A pen and a small notebook.</li>
</ol>

<h2>The day itself</h2>
<p>Arrive forty minutes early — not ten. Traffic in Lahore, Karachi and Islamabad is unpredictable, and arriving flustered costs you the first two minutes of the interview. Dress formally regardless of what the company's website suggests. Switch your phone off completely, not to silent. Greet the panel, sit only when invited, and keep your answers to under two minutes each.</p>

<h2>After the interview</h2>
<p>Write down every question you were asked while it is fresh. If you are not selected, that list is the most useful study material you will ever have for the next attempt.</p>
`,
  },
  {
    slug: 'test-preparation',
    title: 'NTS, PPSC & FPSC Test Preparation Guide 2026 — Syllabus and Strategy',
    h1: 'How to prepare for NTS, PPSC and FPSC written tests',
    description:
      'A practical preparation plan for Pakistani recruitment tests: what each agency tests, how to build a study schedule, and the mistakes that cost marks.',
    updated: '2026-12-01',
    readMins: 9,
    body: `
<h2>Know which test you are sitting</h2>
<p>Pakistani recruitment tests are not interchangeable. Preparing for one does not prepare you for another, and candidates who treat them as the same thing lose months.</p>
<ul>
  <li><strong>NTS</strong> — used by many departments and private organisations. Usually a single multiple-choice paper: English, analytical reasoning, quantitative reasoning, and subject-specific questions. Speed matters more than depth.</li>
  <li><strong>PPSC / FPSC</strong> — a written test followed by an interview. The written stage is typically 100 multiple-choice questions in 90 to 120 minutes, weighted heavily towards the specific post's subject.</li>
  <li><strong>KPPSC / SPSC / BPSC</strong> — similar structure to PPSC, with provincial-specific general knowledge.</li>
</ul>
<p>Always download the syllabus for the exact post from the commission's own website. The syllabus is published, and it is the single most useful document you will have.</p>

<h2>Build a schedule you will actually follow</h2>
<p>Most candidates fail not from lack of effort but from an unstructured one. A workable plan for a test eight weeks away:</p>
<ol>
  <li><strong>Weeks 1–2: syllabus mapping.</strong> List every topic in the official syllabus. Mark each as strong, weak, or unknown. Do not study yet — just map.</li>
  <li><strong>Weeks 3–5: weak topics.</strong> Two hours a day, one topic at a time. Take short notes by hand; writing forces recall in a way reading does not.</li>
  <li><strong>Weeks 6–7: past papers.</strong> One full paper under timed conditions every second day. Mark it honestly and log every wrong answer by topic.</li>
  <li><strong>Week 8: revision only.</strong> No new material. Re-read your notes and redo the questions you got wrong.</li>
</ol>

<h2>Where the marks actually are</h2>
<p>In most Pakistani recruitment papers, three areas account for a disproportionate share of the total: <strong>English</strong>, <strong>general knowledge including Pakistan Affairs</strong>, and <strong>the subject you will teach or practise</strong>. Quantitative reasoning is usually a smaller block but is where candidates lose the most time. Learn to skip a question you cannot solve in forty seconds and come back to it.</p>

<h2>Five mistakes that cost marks</h2>
<ol>
  <li><strong>Not reading the instructions.</strong> Negative marking changes your entire strategy. If there is negative marking, do not guess blindly.</li>
  <li><strong>Spending too long on one question.</strong> Every question is worth the same. A hard question is not worth three easy ones.</li>
  <li><strong>Studying from social media notes.</strong> Screenshots circulating on WhatsApp groups are frequently wrong. Use the official syllabus and a recognised textbook.</li>
  <li><strong>Ignoring Pakistan Affairs.</strong> It appears in almost every paper and is the easiest block to score well in, because the material is finite.</li>
  <li><strong>No timed practice.</strong> Knowing an answer and producing it in fifty seconds are different skills. Only timed practice builds the second one.</li>
</ol>

<h2>The week before</h2>
<p>Confirm your roll number slip, your test centre and the reporting time. Visit the centre a day earlier if you can. Sleep properly for the three nights before — a tired candidate loses more marks than an under-prepared one. On the day, carry your CNIC, roll number slip, two pens and a watch, and leave your phone behind.</p>
`,
  },
];

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const guide = GUIDES.find((g) => g.slug === params.slug);
  if (!guide) return { title: 'Guide not found' };

  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      type: 'article',
      title: guide.title,
      description: guide.description,
      url: `${SITE_URL}/guides/${guide.slug}`,
      modifiedTime: guide.updated,
    },
    twitter: { card: 'summary_large_image', title: guide.title, description: guide.description },
  };
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const guide = GUIDES.find((g) => g.slug === params.slug);
  if (!guide) notFound();

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.h1,
    description: guide.description,
    datePublished: guide.updated,
    dateModified: guide.updated,
    author: { '@type': 'Organization', name: 'JobKhabri.pk' },
    publisher: { '@type': 'Organization', name: 'JobKhabri.pk' },
    mainEntityOfPage: `${SITE_URL}/guides/${guide.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <div className="page-head">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb" style={{ padding: '0 0 14px' }}>
            <Link href="/">Home</Link>
            <span>/</span>
            <span style={{ color: '#a0a0a0' }}>Guides</span>
          </nav>
          <h1>{guide.h1}</h1>
          <p>{guide.description}</p>
          <div className="upd">
            Updated {guide.updated} &middot; {guide.readMins} min read
          </div>
        </div>
      </div>

      <main className="wrap">
        <div className="layout">
          <div>
            <AdSlot
              slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE || ''}
              className="ad-inline"
              label="In-article ad · responsive"
            />
            <article className="prose legal" dangerouslySetInnerHTML={{ __html: guide.body }} />
            <AdSlot
              slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE || ''}
              className="ad-inline"
              label="In-article ad · responsive"
            />
          </div>

          <aside className="side">
            <AdSlot
              slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || ''}
              className="ad-side"
              label="Sidebar · 300×250"
            />
            <div className="panel">
              <h4>More Guides</h4>
              <ul>
                {GUIDES.filter((g) => g.slug !== guide.slug).map((g) => (
                  <li key={g.slug}>
                    <Link href={`/guides/${g.slug}`}>
                      {g.h1.slice(0, 34)} <b>&rarr;</b>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="panel">
              <h4>Browse Jobs</h4>
              <ul>
                <li><Link href="/search">All latest jobs <b>&rarr;</b></Link></li>
                <li><Link href="/province/punjab">Punjab <b>&rarr;</b></Link></li>
                <li><Link href="/province/sindh">Sindh <b>&rarr;</b></Link></li>
                <li><Link href="/organization/fpsc">FPSC <b>&rarr;</b></Link></li>
                <li><Link href="/organization/ppsc">PPSC <b>&rarr;</b></Link></li>
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
