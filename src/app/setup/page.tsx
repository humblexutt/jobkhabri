'use client';

import { useState } from 'react';

/**
 * /setup — Browser se database tables banane ka page.
 * ------------------------------------------------------------------
 * Command line ki zaroorat nahi. Sirf SETUP_SECRET daalein aur button dabayein.
 *
 * Deploy ke baad ek dafa kholein:
 *   https://jobkhabri.pk/setup
 */

type Result = {
  ok?: boolean;
  statementsRun?: number;
  totalStatements?: number;
  jobCount?: number | null;
  created?: number;
  skipped?: number;
  failed?: { step: string; error: string }[];
  errors?: string[];
  next?: string;
  error?: string;
};

export default function SetupPage() {
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState<'' | 'tables' | 'seed'>('');
  const [tables, setTables] = useState<Result | null>(null);
  const [seed, setSeed] = useState<Result | null>(null);

  async function call(path: string, kind: 'tables' | 'seed') {
    setBusy(kind);
    if (kind === 'tables') setTables(null);
    else setSeed(null);

    try {
      const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret }),
      });
      const data: Result = await res.json();
      if (kind === 'tables') setTables(data);
      else setSeed(data);
    } catch (e) {
      const err: Result = { ok: false, error: (e as Error).message };
      if (kind === 'tables') setTables(err);
      else setSeed(err);
    } finally {
      setBusy('');
    }
  }

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <h1>JobKhabri.pk — Setup</h1>
          <p>
            Ye page sirf ek dafa use karna hai. Yahan se database ki tables ban
            jayengi — command line ki zaroorat nahi.
          </p>
          <div className="upd">Ek dafa ka kaam</div>
        </div>
      </div>

      <div className="wrap" style={{ paddingTop: 28, paddingBottom: 60, maxWidth: 720 }}>
        <div className="panel" style={{ padding: 22 }}>
          <h4>
            <span>Setup secret</span>
            <em>Zaroori</em>
          </h4>

          <div className="form">
            <div>
              <label htmlFor="secret">SETUP_SECRET</label>
              <input
                id="secret"
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="apna-secret-yahan"
                autoComplete="off"
              />
              <p style={{ fontSize: 12, color: 'var(--txt-3)', marginTop: 6 }}>
                Wahi value jo aap ne Vercel ke Environment Variables mein daali thi.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn"
                onClick={() => call('/api/setup', 'tables')}
                disabled={!secret || busy !== ''}
                style={{ opacity: !secret || busy !== '' ? 0.45 : 1 }}
              >
                {busy === 'tables' ? 'Tables ban rahi hain…' : '1. Tables banayein'}
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => call('/api/setup/seed', 'seed')}
                disabled={!secret || busy !== ''}
                style={{ opacity: !secret || busy !== '' ? 0.45 : 1 }}
              >
                {busy === 'seed' ? 'Sample jobs daal rahe hain…' : '2. Sample jobs daalein'}
              </button>
            </div>
          </div>
        </div>

        {tables && (
          <div className="panel" style={{ marginTop: 16, padding: 22 }}>
            <h4>
              <span>Tables ka nateeja</span>
              <em>{tables.ok ? 'OK' : 'Error'}</em>
            </h4>
            {tables.ok ? (
              <p style={{ color: 'var(--green)', fontSize: 14 }}>
                ✓ Tables ban gayin ({tables.statementsRun}/{tables.totalStatements}{' '}
                statements). Job table mein abhi {tables.jobCount ?? 0} rows hain.
              </p>
            ) : (
              <p style={{ color: 'var(--red)', fontSize: 14 }}>
                ✗ Kuch masla hua — neeche dekhein.
              </p>
            )}
            {tables.failed && tables.failed.length > 0 && (
              <ul style={{ marginTop: 12, marginLeft: 18, fontSize: 12.5, color: '#f0a0a0' }}>
                {tables.failed.map((f, i) => (
                  <li key={i} style={{ marginBottom: 4 }}>
                    <strong>{f.step}:</strong> {f.error}
                  </li>
                ))}
              </ul>
            )}
            {tables.next && (
              <p style={{ marginTop: 12, fontSize: 12, color: 'var(--txt-3)' }}>{tables.next}</p>
            )}
            {tables.error && (
              <p style={{ marginTop: 12, fontSize: 12.5, color: '#f0a0a0' }}>{tables.error}</p>
            )}
          </div>
        )}

        {seed && (
          <div className="panel" style={{ marginTop: 16, padding: 22 }}>
            <h4>
              <span>Sample jobs ka nateeja</span>
              <em>{seed.ok ? 'OK' : 'Error'}</em>
            </h4>
            {seed.ok ? (
              <p style={{ color: 'var(--green)', fontSize: 14 }}>
                ✓ {seed.created} nayi jobs daali gayin, {seed.skipped} pehle se maujood thin.
              </p>
            ) : (
              <p style={{ color: 'var(--red)', fontSize: 14 }}>✗ Kuch masla hua.</p>
            )}
            {seed.errors && seed.errors.length > 0 && (
              <ul style={{ marginTop: 12, marginLeft: 18, fontSize: 12.5, color: '#f0a0a0' }}>
                {seed.errors.map((e, i) => (
                  <li key={i} style={{ marginBottom: 4 }}>
                    {e}
                  </li>
                ))}
              </ul>
            )}
            {seed.next && (
              <p style={{ marginTop: 12, fontSize: 12, color: 'var(--txt-3)' }}>{seed.next}</p>
            )}
            {seed.error && (
              <p style={{ marginTop: 12, fontSize: 12.5, color: '#f0a0a0' }}>{seed.error}</p>
            )}
          </div>
        )}

        <div className="callout green" style={{ marginTop: 20 }}>
          <b>Sab ho gaya?</b> Ab{' '}
          <a href="/" style={{ color: 'var(--green)', textDecoration: 'underline' }}>
            homepage
          </a>{' '}
          kholein — jobs nazar aani chahiye.
          <br />
          <span style={{ fontSize: 12, opacity: 0.75 }}>
            Kaam khatam hone ke baad Vercel se SETUP_SECRET hata dein, taake koi aur is
            page ko na chala sake.
          </span>
        </div>
      </div>
    </>
  );
}
