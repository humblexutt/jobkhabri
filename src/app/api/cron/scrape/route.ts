import { NextResponse } from 'next/server';

/**
 * GET /api/cron/scrape
 * ------------------------------------------------------------------
 * Vercel Cron isse roz subah 06:00 PKT par call karta hai (vercel.json dekhein).
 *
 * Vercel par Python nahi chalta, is liye ye route GitHub Actions ko
 * "kaam shuru karo" ka signal bhejta hai. GitHub Actions phir
 * scraper/scraper.py chalata hai, jo nayi jobs site par publish karta hai.
 *
 * Zaroori environment variables:
 *   CRON_SECRET        — Vercel khud bhejta hai (Authorization: Bearer ...)
 *   GITHUB_TOKEN       — GitHub Personal Access Token (repo scope)
 *   GITHUB_REPO        — "username/repo-name"  e.g. "ali/jobkhabri"
 *   GITHUB_WORKFLOW    — workflow file ka naam, default "scraper.yml"
 *   GITHUB_BRANCH      — default "main"
 */

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  // ── 1. Auth ──────────────────────────────────────────────────────
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get('authorization');
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  // ── 2. Config check ──────────────────────────────────────────────
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  const workflow = process.env.GITHUB_WORKFLOW || 'scraper.yml';
  const branch = process.env.GITHUB_BRANCH || 'main';

  if (!token || !repo) {
    return NextResponse.json(
      {
        ok: false,
        error: 'GITHUB_TOKEN ya GITHUB_REPO set nahi hai.',
        hint: 'Vercel → Settings → Environment Variables mein dono add karein, phir redeploy karein.',
      },
      { status: 500 }
    );
  }

  // ── 3. GitHub Actions ko trigger karein ──────────────────────────
  const url = `https://api.github.com/repos/${repo}/actions/workflows/${workflow}/dispatches`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
        'User-Agent': 'JobKhabri-Cron',
      },
      body: JSON.stringify({ ref: branch }),
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        {
          ok: false,
          error: `GitHub ne mana kar diya (${res.status})`,
          detail: text.slice(0, 500),
          hint:
            res.status === 404
              ? 'Repo naam ya workflow file ka naam ghalat hai. GITHUB_REPO "username/repo" format mein hona chahiye.'
              : res.status === 401
              ? 'GITHUB_TOKEN expire ho gaya hai — naya token banayein.'
              : 'GitHub Actions tab kholein aur error dekhein.',
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: 'Scraper shuru ho gaya. GitHub Actions tab par progress dekhein.',
      repo,
      workflow,
      branch,
      triggeredAt: new Date().toISOString(),
    });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: (e as Error).message },
      { status: 500 }
    );
  }
}
