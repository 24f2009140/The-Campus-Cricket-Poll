import { NextResponse } from 'next/server';
import {
  createReceiptToken,
  fetchCricketAggregateResults,
  fetchCricketPollBySlug,
  getActivePollSlug,
  getSupabaseAdmin,
  hashVotingToken,
} from '@/lib/supabaseAdmin';
import {
  isValidChoice,
  isValidPollSlug,
  isValidRollNumber,
  normalizePollSlug,
  normalizeRollNumber,
  normalizeToken,
} from '@/lib/validation';

export const dynamic = 'force-dynamic';

interface RpcOutcomeRow {
  outcome: string;
  recorded_choice: string | null;
  voted_at: string | null;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      rollNumber?: unknown;
      token?: unknown;
      choice?: unknown;
      pollSlug?: unknown;
    };

    const pollSlug = body.pollSlug ? normalizePollSlug(body.pollSlug) : getActivePollSlug();
    const rollNumber = normalizeRollNumber(body.rollNumber);
    const rawToken = normalizeToken(body.token);
    const choice = body.choice;

    if (!isValidPollSlug(pollSlug)) {
      return NextResponse.json(
        { error: 'INVALID_POLL_SLUG', message: 'Invalid poll identifier.' },
        { status: 400 }
      );
    }

    if (!rollNumber || !choice) {
      return NextResponse.json(
        {
          error: 'MISSING_FIELDS',
          message: 'Roll number and vote choice are required.',
        },
        { status: 400 }
      );
    }

    if (!isValidRollNumber(rollNumber)) {
      return NextResponse.json(
        {
          error: 'INVALID_ROLL_NUMBER',
          message:
            'Invalid roll number. Expected YYVD(1|5)AXXXX with year 24-26, valid branch code, and roll 01-71.',
        },
        { status: 400 }
      );
    }

    if (!isValidChoice(choice)) {
      return NextResponse.json(
        {
          error: 'INVALID_CHOICE',
          message: 'Vote choice must be either YES or NO.',
        },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const poll = await fetchCricketPollBySlug(supabase, pollSlug);

    if (!poll) {
      return NextResponse.json(
        { error: 'POLL_NOT_FOUND', message: 'Cricket poll not found.' },
        { status: 404 }
      );
    }

    if (poll.require_token && !rawToken) {
      return NextResponse.json(
        {
          error: 'MISSING_TOKEN',
          message: 'Your unique voting token is required.',
        },
        { status: 400 }
      );
    }

    const tokenHash = rawToken ? hashVotingToken(rawToken) : null;

    // Atomic PostgreSQL transaction on cricket_ tables strictly
    const { data, error } = await supabase.rpc('cricket_cast_vote', {
      p_poll_slug: poll.slug,
      p_roll_number: rollNumber,
      p_token_hash: tokenHash,
      p_choice: choice,
    });

    if (error) {
      console.error('[vote] cricket_cast_vote RPC failed:', error);
      return NextResponse.json(
        {
          error: 'VOTE_FAILED',
          message: 'Could not record your vote right now. Please try again.',
        },
        { status: 500 }
      );
    }

    const row = (Array.isArray(data) ? data[0] : data) as RpcOutcomeRow | undefined;
    if (!row) {
      return NextResponse.json(
        {
          error: 'VOTE_FAILED',
          message: 'No confirmation returned from database.',
        },
        { status: 500 }
      );
    }

    switch (row.outcome) {
      case 'RECORDED': {
        const recordedChoice = isValidChoice(row.recorded_choice)
          ? row.recorded_choice
          : choice;
        const receiptToken = createReceiptToken(poll.slug, rollNumber, recordedChoice);
        const results =
          poll.results_visibility === 'always_hidden'
            ? null
            : await fetchCricketAggregateResults(supabase, poll);

        return NextResponse.json(
          {
            status: 'recorded',
            choice: recordedChoice,
            votedAt: row.voted_at ?? new Date().toISOString(),
            receiptToken,
            results,
          },
          { status: 201 }
        );
      }

      case 'ALREADY_VOTED': {
        const existingChoice = isValidChoice(row.recorded_choice)
          ? row.recorded_choice
          : undefined;
        const receiptToken = existingChoice
          ? createReceiptToken(poll.slug, rollNumber, existingChoice)
          : undefined;
        const results =
          poll.results_visibility === 'always_hidden'
            ? null
            : await fetchCricketAggregateResults(supabase, poll);

        return NextResponse.json(
          {
            error: 'ALREADY_VOTED',
            message: 'This roll number has already voted. Votes are permanent.',
            choice: existingChoice,
            votedAt: row.voted_at ?? undefined,
            receiptToken,
            results,
          },
          { status: 409 }
        );
      }

      case 'INVALID_TOKEN':
        return NextResponse.json(
          {
            error: 'INVALID_TOKEN',
            message: 'Invalid voting token for this roll number.',
          },
          { status: 403 }
        );

      case 'TOKEN_USED':
        return NextResponse.json(
          {
            error: 'TOKEN_USED',
            message: 'This voting token has already been redeemed.',
          },
          { status: 409 }
        );

      case 'STUDENT_NOT_FOUND':
        return NextResponse.json(
          {
            error: 'STUDENT_NOT_FOUND',
            message: 'This roll number is not registered for this cricket poll.',
          },
          { status: 403 }
        );

      case 'POLL_NOT_FOUND':
        return NextResponse.json(
          { error: 'POLL_NOT_FOUND', message: 'Cricket poll not found.' },
          { status: 404 }
        );

      case 'POLL_NOT_STARTED':
        return NextResponse.json(
          { error: 'POLL_NOT_STARTED', message: 'Voting has not started yet.' },
          { status: 403 }
        );

      case 'POLL_CLOSED':
        return NextResponse.json(
          { error: 'POLL_CLOSED', message: 'Voting is currently closed.' },
          { status: 403 }
        );

      default:
        return NextResponse.json(
          { error: 'VOTE_FAILED', message: 'Vote could not be recorded.' },
          { status: 500 }
        );
    }
  } catch (err) {
    console.error('[vote] Unexpected error:', err);
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'Unexpected server error while recording your vote.',
      },
      { status: 500 }
    );
  }
}
