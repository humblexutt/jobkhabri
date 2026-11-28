import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="site">
      <div className="wrap">
        <div className="fgrid">
          <div>
            <Link className="brand" href="/">
              <span className="brand-mark">JK</span>
              <span className="brand-txt">
                <b>JobKhabri</b>
                <span>.pk &middot; jobs desk</span>
              </span>
            </Link>
            <p>
              Pakistan&apos;s daily job desk. We read the newspapers and testing-agency notices so you
              don&apos;t have to.
            </p>
          </div>
          <div>
            <h5>Browse</h5>
            <ul>
              <li><Link href="/city/lahore">Jobs by City</Link></li>
              <li><Link href="/province/punjab">Jobs by Province</Link></li>
              <li><Link href="/newspaper/jang">Jobs by Newspaper</Link></li>
              <li><Link href="/organization/fpsc">Jobs by Organization</Link></li>
            </ul>
          </div>
          <div>
            <h5>Company</h5>
            <ul>
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/contact">Contact Us</Link></li>
              <li><Link href="/disclaimer">Disclaimer</Link></li>
              <li><Link href="/privacy-policy">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
          <div>
            <h5>Resources</h5>
            <ul>
              <li><Link href="/guides/cv-writing">CV Writing Guide</Link></li>
              <li><Link href="/guides/interview-tips">Interview Tips</Link></li>
              <li><Link href="/guides/test-preparation">Test Preparation</Link></li>
            </ul>
          </div>
        </div>
        <div className="fbot">
          <div>&copy; {new Date().getFullYear()} JobKhabri.pk — All rights reserved.</div>
          <div>
            Made in Pakistan &middot; <Link href="/privacy-policy">Privacy</Link> &middot;{' '}
            <Link href="/terms-and-conditions">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
