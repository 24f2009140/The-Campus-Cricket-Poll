export const DEFAULT_POLL_SLUG = 'jntu-cricket-2027';

export const ALLOWED_CHOICES = ['YES', 'NO'] as const;
export type VoteChoice = (typeof ALLOWED_CHOICES)[number];

export const ROLL_NUMBER_REGEX =
  /^(24|25|26)VD(1|5)A(66|05|01|03|25|02)(0[1-9]|[1-6][0-9]|7[01])$/;

export const TOKEN_HASH_REGEX = /^[0-9a-f]{64}$/;
export const POLL_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function normalizeRollNumber(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input.trim().toUpperCase().replace(/\s+/g, '');
}

export function normalizeToken(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input.trim();
}

export function normalizePollSlug(input: unknown): string {
  if (typeof input !== 'string' || !input.trim()) return DEFAULT_POLL_SLUG;
  return input.trim().toLowerCase();
}

export function isValidPollSlug(slug: string): boolean {
  return POLL_SLUG_REGEX.test(slug);
}

export function isValidRollNumber(roll: string): boolean {
  return ROLL_NUMBER_REGEX.test(roll);
}

export function isValidChoice(value: unknown): value is VoteChoice {
  return typeof value === 'string' && (ALLOWED_CHOICES as readonly string[]).includes(value);
}

export function isValidTokenHash(value: string): boolean {
  return TOKEN_HASH_REGEX.test(value);
}

export interface AggregateResults {
  pollSlug: string;
  totalVotes: number;
  counts: {
    YES: number;
    NO: number;
  };
  percentages: {
    YES: number;
    NO: number;
  };
  updatedAt: string;
}

export function computePercentages(
  yesCount: number,
  noCount: number,
  pollSlug: string = DEFAULT_POLL_SLUG
): AggregateResults {
  const safeYes = Math.max(0, Math.floor(yesCount));
  const safeNo = Math.max(0, Math.floor(noCount));
  const totalVotes = safeYes + safeNo;

  const yesPct = totalVotes === 0 ? 0 : Math.round((safeYes / totalVotes) * 1000) / 10;
  const noPct = totalVotes === 0 ? 0 : Math.round((100 - yesPct) * 10) / 10;

  return {
    pollSlug,
    totalVotes,
    counts: { YES: safeYes, NO: safeNo },
    percentages: { YES: yesPct, NO: noPct },
    updatedAt: new Date().toISOString(),
  };
}
