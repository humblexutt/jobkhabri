import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Disclaimer',
  description: 'JobKhabri.pk disclaimer: we are an independent job information website, not a recruitment agency, and are not affiliated with any government department.',
  alternates: { canonical: '/disclaimer' },
};

export default function DisclaimerPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Disclaimer</h1>
          <p>Please read this before relying on any information published on JobKhabri.pk.</p>
          <div className="upd">Effective date: 27 November 2026</div>
        </div>
      </section>
      <main className="wrap">
        <div className="legal">
          <div className="box">
            <p style={{ margin: 0 }}><strong>JobKhabri.pk is an independent job information website. We are not a recruitment agency, we are not affiliated with the Federal Public Service Commission, any provincial public service commission, any testing agency, any government department, or any private employer, and we do not process job applications on anyone&apos;s behalf.</strong></p>
          </div>

          <h2>1. Information is for general guidance only</h2>
          <p>All job listings, eligibility criteria, salary estimates, deadlines and application instructions are provided for general information. They are compiled from newspaper advertisements, official recruitment notices and publicly available sources. While we make reasonable efforts to be accurate, we cannot guarantee that every detail is complete, current or correct.</p>

          <h2>2. The official advertisement always prevails</h2>
          <p>Where there is any difference between a listing on JobKhabri.pk and the official advertisement issued by the recruiting organisation, <strong>the official advertisement prevails</strong>. Always read the original advertisement in full before applying.</p>

          <h2>3. Missing or unclear details</h2>
          <p>Where a detail is not clearly stated in the source advertisement, we mark it as <em>[Check Official Ad]</em> rather than guessing.</p>

          <h2>4. No guarantee of employment</h2>
          <p>Publishing a vacancy on this site does not mean the vacancy is still open, that it will be filled, or that any applicant will be selected.</p>

          <h2>5. No fees, ever</h2>
          <p>JobKhabri.pk never charges candidates for access to job listings, and we never ask for payment to &quot;secure&quot; or &quot;process&quot; a job.</p>
          <div className="callout"><b>Beware of scams:</b> If anyone contacts you claiming to represent JobKhabri.pk and asks for money, bank details or your CNIC, it is a fraud. Report it to <a href="mailto:report@jobkhabri.pk">report@jobkhabri.pk</a>.</div>

          <h2>6. Third-party links</h2>
          <p>Listings link to external websites, including official recruitment portals. We do not control those sites and are not responsible for their content, availability, security or privacy practices.</p>

          <h2>7. Copyright of source material</h2>
          <p>Newspaper advertisements and official notices remain the property of their respective publishers and organisations. We summarise and rewrite the factual content of those advertisements in our own words for the purpose of job information.</p>

          <h2>8. Limitation of liability</h2>
          <p>To the fullest extent permitted by law, JobKhabri.pk and its operators are not liable for any loss or damage arising from reliance on information published on this site.</p>

          <h2>9. Advertising</h2>
          <p>This site displays third-party advertising. The presence of an advertisement does not constitute an endorsement of the advertiser, its products or its services.</p>
        </div>
      </main>
    </>
  );
}
