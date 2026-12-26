import { NextResponse } from 'next/server';
import {
  createReceiptToken,
  evaluatePollWindow,
  fetchCricketAggregateResults,
  fetchCricketPollBySlug,
  getActivePollSlug,
  getSupabaseAdmin,
  hashVotingToken,
  timingSafeEqualHex,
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

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      rollNumber?: unknown;
      token?: unknown;
      pollSlug?: unknown;
    };

    const pollSlug = body.pollSlug ? normalizePollSlug(body.pollSlug) : getActivePollSlug();
    const rollNumber = normalizeRollNumber(body.rollNumber);
    const rawToken = normalizeToken(body.token);

    if (!isValidPollSlug(pollSlug)) {
      return NextResponse.json(
        { error: 'INVALID_POLL_SLUG', message: 'Invalid poll identifier.' },
        { status: 400 }
      );
    }

    if (!rollNumber) {
      return NextResponse.json(
        { error: 'MISSING_ROLL_NUMBER', message: 'Roll number is required.' },
        { status: 400 }
      );
    }

    if (!isValidRollNumber(rollNumber)) {
      return NextResponse.json(
        {
          error: 'INVALID_ROLL_NUMBER',
          message:
            'Invalid roll number format. Allowed years: 24, 25, 26; section: 1 or 5; branch codes: 66, 05, 01, 03, 25, 02; roll: 01-71.',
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

    const pollWindow = evaluatePollWindow(poll);

    const { data: existingVote, error: voteError } = await supabase
      .from('cricket_votes')
      .select('choice, created_at')
      .eq('poll_id', poll.id)
      .eq('roll_number', rollNumber)
      .maybeSingle();

    if (voteError) {
      console.error('[check-status] cricket_votes lookup failed:', voteError);
      return NextResponse.json(
        {
          error: 'DATABASE_ERROR',
          message: 'Unable to verify roll number right now. Please try again.',
        },
        { status: 500 }
      );
    }

    if (existingVote && isValidChoice(existingVote.choice)) {
      const receiptToken = createReceiptToken(poll.slug, rollNumber, existingVote.choice);
      const results =
        poll.results_visibility === 'always_hidden'
          ? null
          : await fetchCricketAggregateResults(supabase, poll);

      return NextResponse.json({
        hasVoted: true,
        pollStatus: pollWindow.isOpen ? 'open' : 'closed',
        requireToken: poll.require_token,
        choice: existingVote.choice,
        votedAt: existingVote.created_at,
        receiptToken,
        results,
      });
    }

    if (!pollWindow.isOpen) {
      return NextResponse.json(
        {
          error: pollWindow.reason ?? 'POLL_CLOSED',
          message:
            pollWindow.reason === 'POLL_NOT_STARTED'
              ? 'Voting has not started yet. Check back soon, mama!'
              : 'Voting is currently closed.',
        },
        { status: 403 }
      );
    }

    const { data: student, error: studentError } = await supabase
      .from('cricket_students')
      .select('roll_number, token_hash, token_used')
      .eq('poll_id', poll.id)
      .eq('roll_number', rollNumber)
      .maybeSingle();

    if (studentError) {
      console.error('[check-status] cricket_students lookup failed:', studentError);
      return NextResponse.json(
        {
          error: 'DATABASE_ERROR',
          message: 'Unable to verify eligibility right now. Please try again.',
        },
        { status: 500 }
      );
    }

    if (!student) {
      return NextResponse.json(
        {
          error: 'STUDENT_NOT_FOUND',
          message: 'This roll number is not registered for this cricket poll.',
        },
        { status: 403 }
      );
    }

    if (student.token_used) {
      return NextResponse.json(
        {
          error: 'TOKEN_USED',
          message: 'This voting token has already been used.',
        },
        { status: 409 }
      );
    }

    if (poll.require_token) {
      if (!rawToken) {
        return NextResponse.json(
          {
            error: 'MISSING_TOKEN',
            message: 'Please enter your unique voting token.',
          },
          { status: 400 }
        );
      }

      const tokenHash = hashVotingToken(rawToken);
      if (!timingSafeEqualHex(tokenHash, student.token_hash)) {
        return NextResponse.json(
          {
            error: 'INVALID_TOKEN',
            message: 'Invalid voting token for this roll number.',
          },
          { status: 403 }
        );
      }
    }

    // Never leak results before the student votes
    return NextResponse.json({
      hasVoted: false,
      pollStatus: 'open',
      requireToken: poll.require_token,
    });
  } catch (err) {
    console.error('[check-status] Unexpected error:', err);
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'Something went wrong on the server. Please try again.',
      },
      { status: 500 }
    );
  }
}
