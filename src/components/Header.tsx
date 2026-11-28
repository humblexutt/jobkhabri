import Link from 'next/link';

export default function Header() {
  return (
    <>
      <div className="topstrip">
        <div className="wrap">
          <div>
            <span className="dot" /> Live feed &middot; updated every morning
          </div>
          <div>
            <Link href="/about">About</Link> &nbsp;/&nbsp; <Link href="/contact">Contact</Link> &nbsp;/&nbsp;{' '}
            <Link href="/privacy-policy">Privacy</Link>
          </div>
        </div>
      </div>
      <header className="site">
        <div className="wrap nav">
          <Link className="brand" href="/">
            <span className="brand-mark">JK</span>
            <span className="brand-txt">
              <b>JobKhabri</b>
              <span>.pk &middot; jobs desk</span>
            </span>
          </Link>
          <nav className="nav-links">
            <Link href="/">Latest Jobs</Link>
            <Link href="/city/lahore">By City</Link>
            <Link href="/province/punjab">By Province</Link>
            <Link href="/newspaper/jang">Newspapers</Link>
            <Link href="/organization/fpsc">Organizations</Link>
            <Link href="/profession/teaching">Professions</Link>
          </nav>
          <Link className="nav-cta" href="/#alerts">
            Get Job Alerts
          </Link>
        </div>
      </header>
    </>
  );
}
