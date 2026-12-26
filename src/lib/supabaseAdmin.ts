import crypto from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  computePercentages,
  DEFAULT_POLL_SLUG,
  type AggregateResults,
  type VoteChoice,
} from './validation';

let cachedClient: SupabaseClient | null = null;

export function getActivePollSlug(): string {
  const configured = process.env.CRICKET_POLL_SLUG || process.env.NEXT_PUBLIC_POLL_SLUG;
  if (configured && configured.trim()) return configured.trim().toLowerCase();
  return DEFAULT_POLL_SLUG;
}

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      'Server misconfiguration: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
    );
  }

  cachedClient = createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
    },
  });

  return cachedClient;
}

export function hashVotingToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken.trim()).digest('hex');
}

export function timingSafeEqualHex(aHex: string, bHex: string): boolean {
  try {
    const a = Buffer.from(aHex.toLowerCase(), 'hex');
    const b = Buffer.from(bHex.toLowerCase(), 'hex');
    if (a.length === 0 || a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function getReceiptSecret(): string {
  const configured = process.env.VOTE_RECEIPT_SECRET;
  if (configured && configured.length >= 16) return configured;

  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || '';
  if (!serviceKey) {
    throw new Error('Server misconfiguration: missing secret for receipt signing.');
  }
  return crypto
    .createHash('sha256')
    .update(`jntu-cricket-poll-receipt:${serviceKey}`)
    .digest('hex');
}

export function createReceiptToken(
  pollSlug: string,
  rollNumber: string,
  choice: VoteChoice
): string {
  const payload = Buffer.from(
    JSON.stringify({ s: pollSlug, r: rollNumber, c: choice, t: Date.now() })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getReceiptSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyReceiptToken(
  token: string
): { pollSlug: string; rollNumber: string; choice: VoteChoice } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, providedSig] = parts;
    if (!payload || !providedSig) return null;

    const expectedSig = crypto
      .createHmac('sha256', getReceiptSecret())
      .update(payload)
      .digest('base64url');

    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      s?: unknown;
      r?: unknown;
      c?: unknown;
    };
    if (
      typeof parsed.s !== 'string' ||
      typeof parsed.r !== 'string' ||
      (parsed.c !== 'YES' && parsed.c !== 'NO')
    ) {
      return null;
    }

    return { pollSlug: parsed.s, rollNumber: parsed.r, choice: parsed.c };
  } catch {
    return null;
  }
}

export interface CricketPollRow {
  id: string;
  slug: string;
  title: string;
  poll_status: 'open' | 'closed';
  start_time: string | null;
  end_time: string | null;
  results_visibility: 'after_vote' | 'always_hidden' | 'public';
  require_token: boolean;
  created_at: string;
  updated_at: string;
}

export async function fetchCricketPollBySlug(
  supabase: SupabaseClient,
  slug: string = getActivePollSlug()
): Promise<CricketPollRow | null> {
  const { data, error } = await supabase
    .from('cricket_polls')
    .select(
      'id, slug, title, poll_status, start_time, end_time, results_visibility, require_token, created_at, updated_at'
    )
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw error;
  return (data as CricketPollRow) ?? null;
}

export function evaluatePollWindow(poll: CricketPollRow): {
  isOpen: boolean;
  reason?: 'POLL_CLOSED' | 'POLL_NOT_STARTED';
} {
  if (poll.poll_status !== 'open') {
    return { isOpen: false, reason: 'POLL_CLOSED' };
  }
  const now = Date.now();
  if (poll.start_time && now < new Date(poll.start_time).getTime()) {
    return { isOpen: false, reason: 'POLL_NOT_STARTED' };
  }
  if (poll.end_time && now > new Date(poll.end_time).getTime()) {
    return { isOpen: false, reason: 'POLL_CLOSED' };
  }
  return { isOpen: true };
}

export async function fetchCricketAggregateResults(
  supabase: SupabaseClient,
  poll: Pick<CricketPollRow, 'id' | 'slug'>
): Promise<AggregateResults> {
  const { data: rpcData, error: rpcError } = await supabase.rpc(
    'cricket_get_vote_counts',
    { p_poll_slug: poll.slug }
  );

  if (!rpcError && Array.isArray(rpcData)) {
    let yes = 0;
    let no = 0;
    for (const row of rpcData as Array<{ choice: string; vote_count: number | string }>) {
      if (row.choice === 'YES') yes = Number(row.vote_count) || 0;
      if (row.choice === 'NO') no = Number(row.vote_count) || 0;
    }
    return computePercentages(yes, no, poll.slug);
  }

  // Fallback exact head counts scoped strictly to cricket_votes & poll.id
  const [yesRes, noRes] = await Promise.all([
    supabase
      .from('cricket_votes')
      .select('id', { count: 'exact', head: true })
      .eq('poll_id', poll.id)
      .eq('choice', 'YES'),
    supabase
      .from('cricket_votes')
      .select('id', { count: 'exact', head: true })
      .eq('poll_id', poll.id)
      .eq('choice', 'NO'),
  ]);

  if (yesRes.error) throw yesRes.error;
  if (noRes.error) throw noRes.error;

  return computePercentages(yesRes.count ?? 0, noRes.count ?? 0, poll.slug);
}
