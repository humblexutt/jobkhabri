import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and conditions for using JobKhabri.pk, including acceptable use, intellectual property, third-party links and limitation of liability.',
  alternates: { canonical: '/terms-and-conditions' },
};

export default function TermsPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Terms &amp; Conditions</h1>
          <p>The rules that apply when you use JobKhabri.pk.</p>
          <div className="upd">Effective date: 27 November 2026</div>
        </div>
      </section>
      <main className="wrap">
        <div className="legal">
          <p>These terms and conditions govern your use of jobkhabri.pk. By accessing or using the site, you agree to be bound by them.</p>

          <h2>1. About the service</h2>
          <p>JobKhabri.pk publishes job advertisements and recruitment information for the benefit of job seekers in Pakistan. The service is provided free of charge to visitors. We are an information publisher, not a recruiter, employer or agent.</p>

          <h2>2. Acceptable use</h2>
          <ul>
            <li>Do not scrape, crawl or bulk-download the site in a way that degrades service for other users.</li>
            <li>Do not republish substantial portions of our content without written permission.</li>
            <li>Do not use the site to distribute malware, spam or unlawful material.</li>
            <li>Do not attempt to gain unauthorised access to any part of the site or its infrastructure.</li>
            <li>Do not impersonate JobKhabri.pk or misrepresent an affiliation with us.</li>
          </ul>

          <h2>3. Intellectual property</h2>
          <p>The site&apos;s design, layout, original written descriptions and code are owned by JobKhabri.pk and protected by copyright. You may share links to individual job pages freely and quote short excerpts with clear attribution.</p>

          <h2>4. Accuracy and availability</h2>
          <p>We aim to publish accurate, timely information, but the site is provided &quot;as is&quot; and &quot;as available&quot;. See our <a href="/disclaimer">Disclaimer</a> for details.</p>

          <h2>5. Third-party links and advertising</h2>
          <p>The site contains links to external websites and displays third-party advertising. We are not responsible for the content, accuracy, security or practices of any third party.</p>

          <h2>6. User submissions</h2>
          <p>If you send us a job listing, correction or other content, you confirm that you have the right to share it and you grant us a non-exclusive, royalty-free licence to publish, edit and display it on the site.</p>

          <h2>7. Job alert emails</h2>
          <p>Job alerts are sent only to addresses that have opted in. You can unsubscribe at any time using the link in any alert email.</p>

          <h2>8. Limitation of liability</h2>
          <p>To the maximum extent permitted by law, JobKhabri.pk and its operators shall not be liable for any indirect, incidental, special or consequential damages arising from your use of or inability to use the site.</p>

          <h2>9. Privacy</h2>
          <p>Our handling of personal information is described in our <a href="/privacy-policy">Privacy Policy</a>, which forms part of these terms.</p>

          <h2>10. Governing law</h2>
          <p>These terms are governed by the laws of the Islamic Republic of Pakistan. Any dispute shall be subject to the exclusive jurisdiction of the courts of Lahore, Punjab.</p>
        </div>
      </main>
    </>
  );
}
