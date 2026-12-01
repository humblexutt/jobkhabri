import slugify from 'slugify';

/**
 * Canonical site origin.
 *
 * Order of preference:
 *   1. NEXT_PUBLIC_SITE_URL  — set this to https://jobkhabri.pk once the domain is live
 *   2. VERCEL_PROJECT_PRODUCTION_URL — Vercel's own production domain
 *   3. VERCEL_URL — the deployment URL (preview builds)
 *   4. localhost
 *
 * Without steps 2-3 a fresh deploy emits canonicals and sitemap URLs pointing at
 * a domain that does not exist yet, which is what makes Google drop the pages.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');

  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prod) return `https://${prod.replace(/\/+$/, '')}`;

  const dep = process.env.VERCEL_URL?.trim();
  if (dep) return `https://${dep.replace(/\/+$/, '')}`;

  return 'http://localhost:3000';
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'JobKhabri.pk';

export function slug(input: string): string {
  return slugify(input, { lower: true, strict: true, trim: true });
}

/** Truncate to a hard character limit on a word boundary. */
export function clamp(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim() + '…';
}

/** Build the canonical job URL. */
export function jobUrl(jobSlug: string): string {
  return `${SITE_URL}/jobs/${jobSlug}`;
}

/**
 * Generate an SEO title under 60 chars where possible.
 * Pattern: "{Title} Jobs {Year} — {Posts} Posts | {Org}"
 */
export function buildSeoTitle(j: {
  title: string;
  organization: string;
  vacancies?: number | null;
  year?: number;
}): string {
  const year = j.year ?? new Date().getFullYear();
  const posts = j.vacancies ? ` — ${j.vacancies} Posts` : '';
  const full = `${j.title} Jobs ${year}${posts} | ${j.organization}`;
  return clamp(full, 65);
}

/**
 * Meta description under 155 characters, always ending on a complete phrase.
 */
export function buildMetaDescription(j: {
  title: string;
  organization: string;
  city: string;
  vacancies?: number | null;
  bpsScale?: string | null;
  deadline?: Date | null;
}): string {
  const parts: string[] = [];
  parts.push(
    j.vacancies
      ? `${j.vacancies} ${j.title} posts at ${j.organization}, ${j.city}.`
      : `${j.title} vacancy at ${j.organization}, ${j.city}.`
  );
  if (j.bpsScale) parts.push(`${j.bpsScale}.`);
  if (j.deadline) {
    parts.push(
      `Last date ${j.deadline.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })}.`
    )
  }
  parts.push('Eligibility and how to apply.');
  return clamp(parts.join(' '), 155);
}

/** Human-readable date used across the UI. */
export function fmtDate(d?: Date | string | null): string {
  if (!d) return '[Check Official Ad]';
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

/**
 * Strip the decorations we append ourselves from a stored title.
 *
 * Scraped titles often already carry "(BPS-17)" or "— 46 Posts" because the
 * source ad wrote them that way. If the card then appends the same suffix you
 * get "Lecturer Physics (BPS-17) — 214 Posts (BPS-17) — 214 Posts".
 * Always run a title through this before adding a suffix.
 */
export function cleanTitle(title: string): string {
  return title
    .replace(/\s*[\(\[]\s*BPS[-\s]?\d{1,2}\s*[\)\]]/gi, '')
    .replace(/\s*[\(\[]\s*PPS[-\s]?\d{1,2}\s*[\)\]]/gi, '')
    .replace(/\s*[—–-]\s*\d{1,4}\s*(?:posts?|vacanc(?:y|ies)|seats?)\s*$/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Build the display title used in cards and H1s, without repeating suffixes. */
export function displayTitle(j: {
  title: string;
  bpsScale?: string | null;
  vacancies?: number | null;
}): string {
  const base = cleanTitle(j.title);
  const bps = j.bpsScale ? ` (${j.bpsScale})` : '';
  const posts = j.vacancies ? ` — ${j.vacancies} Posts` : '';
  return `${base}${bps}${posts}`;
}

/** Days remaining until a deadline (negative = passed). */
export function daysLeft(d?: Date | string | null): number | null {
  if (!d) return null;
  const date = typeof d === 'string' ? new Date(d) : d;
  return Math.ceil((date.getTime() - Date.now()) / 86_400_000);
}
