import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import {
  fetchCricketPollBySlug,
  getActivePollSlug,
  getSupabaseAdmin,
  hashVotingToken,
} from '@/lib/supabaseAdmin';
import {
  isValidRollNumber,
  isValidTokenHash,
  normalizeRollNumber,
} from '@/lib/validation';

export const dynamic = 'force-dynamic';

interface ImportEntry {
  poll_id: string;
  roll_number: string;
  token_hash: string;
}

export async function POST(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json(
      { error: 'UNAUTHORIZED', message: 'Admin authentication required.' },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      mode?: 'hashes' | 'generate';
      text?: unknown;
    };

    const mode = body.mode === 'generate' ? 'generate' : 'hashes';
    const rawText = typeof body.text === 'string' ? body.text : '';

    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith('#'));

    if (lines.length === 0) {
      return NextResponse.json(
        { error: 'EMPTY_INPUT', message: 'Provide at least one roll number.' },
        { status: 400 }
      );
    }

    if (lines.length > 1000) {
      return NextResponse.json(
        { error: 'TOO_MANY_ROWS', message: 'Import at most 1000 rows per batch.' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const poll = await fetchCricketPollBySlug(supabase, getActivePollSlug());
    if (!poll) {
      return NextResponse.json(
        { error: 'POLL_NOT_FOUND', message: 'Cricket poll not found.' },
        { status: 404 }
      );
    }

    const toUpsert: ImportEntry[] = [];
    const generatedTokens: Array<{ rollNumber: string; token: string }> = [];
    const rejected: Array<{ line: string; reason: string }> = [];
    const seen = new Set<string>();

    for (const line of lines) {
      const parts = line.split(/[,\t;]+/).map((p) => p.trim());
      const roll = normalizeRollNumber(parts[0]);

      if (!isValidRollNumber(roll)) {
        rejected.push({ line, reason: 'Invalid roll number format' });
        continue;
      }

      if (seen.has(roll)) {
        rejected.push({ line, reason: 'Duplicate roll number in batch' });
        continue;
      }
      seen.add(roll);

      if (mode === 'generate') {
        const rawToken = crypto.randomBytes(6).toString('base64url').toUpperCase();
        toUpsert.push({
          poll_id: poll.id,
          roll_number: roll,
          token_hash: hashVotingToken(rawToken),
        });
        generatedTokens.push({ rollNumber: roll, token: rawToken });
      } else {
        const candidate = (parts[1] || '').toLowerCase();
        if (!candidate) {
          rejected.push({ line, reason: 'Missing token_hash column' });
          continue;
        }
        const tokenHash = isValidTokenHash(candidate)
          ? candidate
          : hashVotingToken(parts[1]);
        toUpsert.push({
          poll_id: poll.id,
          roll_number: roll,
          token_hash: tokenHash,
        });
      }
    }

    if (toUpsert.length === 0) {
      return NextResponse.json(
        {
          error: 'NO_VALID_ROWS',
          message: 'No valid rows found to import.',
          rejected,
        },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from('cricket_students')
      .upsert(toUpsert, {
        onConflict: 'poll_id,roll_number',
        ignoreDuplicates: true,
      });

    if (error) {
      console.error('[admin/students/import] error:', error);
      return NextResponse.json(
        { error: 'DATABASE_ERROR', message: 'Failed to import students.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      pollSlug: poll.slug,
      imported: toUpsert.length,
      rejectedCount: rejected.length,
      rejected,
      generatedTokens: mode === 'generate' ? generatedTokens : undefined,
    });
  } catch (err) {
    console.error('[admin/students/import] unexpected:', err);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Unexpected error during import.' },
      { status: 500 }
    );
  }
}
