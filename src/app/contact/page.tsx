import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact JobKhabri.pk for corrections, job submissions, advertising enquiries or partnership requests.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Contact Us</h1>
          <p>Corrections, job submissions, advertising and partnership enquiries — all go to the same desk.</p>
          <div className="upd">We reply within 2 working days</div>
        </div>
      </section>
      <main className="wrap">
        <div className="legal">
          <h2>Email us directly</h2>
          <div className="box">
            <p style={{ margin: '0 0 6px' }}><strong>General &amp; corrections:</strong> <a href="mailto:hello@jobkhabri.pk">hello@jobkhabri.pk</a></p>
            <p style={{ margin: '0 0 6px' }}><strong>Advertising &amp; partnerships:</strong> <a href="mailto:ads@jobkhabri.pk">ads@jobkhabri.pk</a></p>
            <p style={{ margin: 0 }}><strong>Report a scam listing:</strong> <a href="mailto:report@jobkhabri.pk">report@jobkhabri.pk</a></p>
          </div>

          <h2>Send a message</h2>
          <form className="form" action="/api/contact" method="post">
            <div><label htmlFor="name">Your name *</label><input id="name" name="name" type="text" placeholder="Full name" required /></div>
            <div><label htmlFor="email">Email address *</label><input id="email" name="email" type="email" placeholder="you@example.com" required /></div>
            <div>
              <label htmlFor="topic">What is this about?</label>
              <select id="topic" name="topic">
                <option>Correction to a job listing</option>
                <option>Submit a new job</option>
                <option>Advertising enquiry</option>
                <option>Report a scam</option>
                <option>Something else</option>
              </select>
            </div>
            <div><label htmlFor="msg">Message *</label><textarea id="msg" name="message" placeholder="Include the job title and page link if you are reporting a correction." required /></div>
            <button className="btn" type="submit">Send Message</button>
          </form>

          <h2>Postal address</h2>
          <p>JobKhabri.pk<br />Office 12, 2nd Floor, Gulberg III<br />Lahore 54660, Punjab<br />Pakistan</p>
        </div>
      </main>
    </>
  );
}
