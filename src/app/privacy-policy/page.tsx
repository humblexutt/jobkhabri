import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'JobKhabri.pk privacy policy: what data we collect, how cookies and Google AdSense work on this site, and how to control advertising personalisation.',
  alternates: { canonical: '/privacy-policy' },
};

export default function PrivacyPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Privacy Policy</h1>
          <p>This policy explains what information JobKhabri.pk collects, why we collect it, and the choices you have.</p>
          <div className="upd">Effective date: 27 November 2026</div>
        </div>
      </section>
      <main className="wrap">
        <div className="legal">
          <p>JobKhabri.pk (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) operates the website at jobkhabri.pk. This page describes our practices regarding the collection, use and disclosure of information when you visit our site.</p>

          <h2>1. Information we collect</h2>
          <ul>
            <li><strong>Email address</strong> — only if you subscribe to job alerts or write to us.</li>
            <li><strong>Message content</strong> — the text of any enquiry, correction or report you send us.</li>
            <li><strong>Log data</strong> — IP address, browser type, device type, referring page, pages visited and timestamps.</li>
            <li><strong>Cookies</strong> — small files used to remember preferences and to serve advertising.</li>
          </ul>
          <p>We do not ask for, and do not want, your CNIC number, bank details, passwords or any other sensitive personal data.</p>

          <h2>2. How we use information</h2>
          <ul>
            <li>To operate, maintain and improve the website.</li>
            <li>To send job alert emails you have asked for.</li>
            <li>To reply to your enquiries and corrections.</li>
            <li>To measure traffic and understand which pages are useful.</li>
            <li>To display advertising that funds the site.</li>
          </ul>

          <h2>3. Cookies</h2>
          <p>We use cookies for essential functions (remembering search filters), analytics (aggregate traffic patterns) and advertising (allowing partners to show relevant ads). You can block or delete cookies through your browser settings.</p>

          <h2>4. Google AdSense and third-party advertising</h2>
          <div className="box">
            <p>We use Google AdSense to display advertisements. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this and other websites.</p>
            <p>Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visit to our site and/or other sites on the internet.</p>
            <p style={{ marginBottom: 0 }}>You may opt out of personalised advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener nofollow">Google Ads Settings</a>, or opt out of third-party vendor cookies at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener nofollow">aboutads.info</a>.</p>
          </div>

          <h2>5. Sharing of information</h2>
          <p>We do not sell, rent or trade your personal information. We share information only with service providers who help us run the site, where required by law, or to protect our rights and the safety of our users.</p>

          <h2>6. Data retention</h2>
          <p>Job alert email addresses are kept until you unsubscribe. Contact messages are kept for up to 24 months. Server logs are rotated and deleted within 90 days.</p>

          <h2>7. Your rights</h2>
          <p>You may ask us to access, correct or delete the personal information we hold about you, and you may unsubscribe at any time. Email <a href="mailto:privacy@jobkhabri.pk">privacy@jobkhabri.pk</a>.</p>

          <h2>8. Children&apos;s privacy</h2>
          <p>This site is intended for people aged 16 and over. We do not knowingly collect personal information from children.</p>

          <h2>9. External links</h2>
          <p>Job listings link to official recruitment portals and third-party websites. We are not responsible for their privacy practices.</p>

          <h2>10. Changes to this policy</h2>
          <p>We may update this policy from time to time. The effective date at the top of the page will change when we do.</p>
        </div>
      </main>
    </>
  );
}
