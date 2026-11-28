import slugify from 'slugify';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://jobkhabri.pk';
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

/** Days remaining until a deadline (negative = passed). */
export function daysLeft(d?: Date | string | null): number | null {
  if (!d) return null;
  const date = typeof d === 'string' ? new Date(d) : d;
  return Math.ceil((date.getTime() - Date.now()) / 86_400_000);
}
